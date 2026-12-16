"use client";

import Link from "next/link";
import { useConvexAuth, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
import { useEffect, useRef, useState } from "react";

import AnonymousLogin from "../../AnonymousLogin";
import { Brand, SceneArt, Wave } from "../../ui/PhoneUI";

export default function RecordPage() {
  const { isAuthenticated } = useConvexAuth();
  const [isStarting, setIsStarting] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const generateUploadUrl = useMutation(api.voiceMessages.generateUploadUrl);
  const saveVoiceMessage = useMutation(api.voiceMessages.save);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  // state는 화면에 표시하고, ref는 리렌더 전에 연속 클릭을 막는 잠금으로 씁니다.
  const isUploadingRef = useRef(false);
  const audioDurationRef = useRef<number | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  // 녹음기와 음성 조각은 화면에 직접 그리지 않으므로 ref에 보관합니다.
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioUrlRef = useRef<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioURL] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const autoStopTimeoutRef = useRef<number | null>(null);
  const isStartingRef = useRef(false);
  const mountedRef = useRef(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const remainingSeconds = String(seconds % 60).padStart(2, "0");
  const formattedTime = `${minutes}:${remainingSeconds}`;

  // 브라우저가 파일 길이를 알려주면 화면과 저장에 그 값을 사용합니다.
  function handlePreviewDuration(audio: HTMLAudioElement) {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    audioDurationRef.current = audio.duration;
    setSeconds(Math.min(Math.floor(audio.duration), 60));
  }

  async function handleUploadRecording() {
    if (!isAuthenticated || !audioBlob || isRecording || mediaRecorderRef.current || isUploadingRef.current || isSaved) return;
    const duration = audioDurationRef.current ?? seconds;
    if (duration <= 0) {
      setErrorMessage("녹음 시간을 확인할 수 없어요. 1초 이상 녹음해 주세요.");
      return;
    }
    isUploadingRef.current = true;
    setIsUploading(true);
    setErrorMessage(null);
    try {
      // ① 업로드 주소 발급 → ② 음성 전송 → ③ 파일 ID와 길이 저장.
      const uploadUrl = await generateUploadUrl();
      const response = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": audioBlob.type || "application/octet-stream" },
        body: audioBlob,
      });
      if (!response.ok) throw new Error("음성 파일 업로드에 실패했어요.");
      const { storageId } = await response.json() as { storageId: Id<"_storage"> };
      await saveVoiceMessage({ storageId, duration: Math.min(duration, 60) });
      if (mountedRef.current) setIsSaved(true);
    } catch (error) {
      console.error("녹음 저장 실패:", error);
      if (mountedRef.current) setErrorMessage("저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      isUploadingRef.current = false;
      if (mountedRef.current) setIsUploading(false);
    }
  }

  // MediaRecorder가 전달하는 조각을 모았다가 종료 이벤트에서 합칩니다.
  const handleDataAvailable = (event: BlobEvent) => {
    if (event.data.size > 0) audioChunksRef.current.push(event.data);
  };

  const handleSaveRecording = () => {
    const blob = new Blob(audioChunksRef.current, {
      type: audioChunksRef.current[0]?.type,
    });
    if (blob.size === 0) {
      setErrorMessage("녹음된 소리가 없어요. 다시 시도해 주세요.");
      return;
    }

    // Blob을 브라우저에서 재생할 임시 주소로 만들고 이전 주소는 반환합니다.
    const url = URL.createObjectURL(blob);
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    audioUrlRef.current = url;
    setAudioBlob(blob);
    setAudioURL(url);
  };

  async function handleStartRecording() {
    if (isRecording || mediaRecorderRef.current || isStartingRef.current || isUploadingRef.current) return;

    isStartingRef.current = true;
    setIsStarting(true);
    setErrorMessage(null);
    let stream: MediaStream | null = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // 권한을 기다리다가 화면을 떠난 경우에도 마이크를 반환합니다.
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const mediaRecorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecorder.ondataavailable = handleDataAvailable;
      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;

      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
      audioDurationRef.current = null;
      setIsSaved(false);
      setAudioBlob(null);
      setAudioURL(null);
      setSeconds(0);
      setIsRecording(true);

      // setInterval은 표시만 갱신하고, 실제 자동 종료는 이 타이머가 맡습니다.
      autoStopTimeoutRef.current = window.setTimeout(() => {
        if (!mediaRecorderRef.current) return;
        setSeconds(60);
        handleStopRecording();
      }, 60_000);
    } catch (error) {
      stream?.getTracks().forEach((track) => track.stop());
      console.error("마이크를 사용할 수 없어요.", error);
      if (mountedRef.current) {
        setErrorMessage("마이크를 사용할 수 없어요. 권한과 입력 장치를 확인해 주세요.");
      }
    } finally {
      isStartingRef.current = false;
      if (mountedRef.current) setIsStarting(false);
    }
  }

  function handleStopRecording() {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === "inactive") return;

    if (autoStopTimeoutRef.current !== null) {
      window.clearTimeout(autoStopTimeoutRef.current);
      autoStopTimeoutRef.current = null;
    }

    // 마지막 데이터가 도착한 뒤 stop 이벤트에서 음성을 합칩니다.
    recorder.onstop = () => {
      if (mountedRef.current) {
        handleSaveRecording();
        setIsFinishing(false);
      }
      recorder.stream.getTracks().forEach((track) => track.stop());
      mediaRecorderRef.current = null;
    };
    setIsFinishing(true);
    recorder.stop();
    setIsRecording(false);
  }

  // 다른 화면으로 이동할 때 마이크, 예약된 종료, 임시 URL을 정리합니다.
  useEffect(() => {
    mountedRef.current = true;
    const recorderRef = mediaRecorderRef;
    const urlRef = audioUrlRef;
    const timeoutRef = autoStopTimeoutRef;
    return () => {
      mountedRef.current = false;
      const recorder = recorderRef.current;
      if (recorder) {
        recorder.onstop = null;
        recorder.ondataavailable = null;
        if (recorder.state !== "inactive") recorder.stop();
        recorder.stream.getTracks().forEach((track) => track.stop());
        recorderRef.current = null;
      }
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!isRecording) return;
    const intervalId = window.setInterval(() => {
      setSeconds((previous) => Math.min(previous + 1, 60));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [isRecording]);

  // 녹음 파일이 준비되면 미리듣기, 서버 저장이 성공하면 완료 화면을 표시합니다.
  const reviewing = Boolean(audioBlob && audioUrl);

  return (
    <main className="scene scene-paper">
      <div className="content phone-flow">
        <Brand />
        {isSaved ? (
          <>
            <SceneArt quiet />
            <div className="copy" role="status">
              <h1>전화가 남겨졌습니다.</h1>
              <p>언제, 누구에게 닿게 될지는 몰라요.<br />그게 이 전화의 작은 비밀입니다.</p>
            </div>
            <div className="actions inset-actions">
              <Link className="action action-primary" href="/">홈으로 돌아가기</Link>
              <Link className="action action-secondary" href="/history">남긴 전화 보기</Link>
            </div>
          </>
        ) : (
          <>
            <div className="copy record-copy">
              {reviewing && <div className="check-badge" aria-hidden="true">✓</div>}
              <h1>{reviewing ? "목소리가 담겼습니다." : <>지금, 당신의<br />목소리를 남겨주세요.</>}</h1>
              <p>{reviewing ? "남기기 전에 한 번 들어보세요." : "좋은 목소리는 언젠가 어딘가에 닿아요."}</p>
            </div>
            <div className="voice-panel">
              <Wave active={isRecording} />
              <span className="timer" aria-label={`녹음 시간 ${seconds}초`}>{formattedTime}</span>
              <div className="preview-slot">
                {reviewing && audioUrl ? (
                  <audio
                    controls src={audioUrl} aria-label="녹음 미리듣기"
                    onLoadedMetadata={(event) => handlePreviewDuration(event.currentTarget)}
                    onDurationChange={(event) => handlePreviewDuration(event.currentTarget)}
                  />
                ) : <span className="muted">최대 01:00</span>}
              </div>
            </div>
            <div className="actions inset-actions">
              {reviewing ? (
                <>
                  {isAuthenticated ? (
                    <button className="action action-primary" type="button" disabled={isUploading} onClick={handleUploadRecording}>
                      {isUploading ? "전화를 남기는 중…" : "이대로 전화 남기기"}
                    </button>
                  ) : <AnonymousLogin />}
                  <button className="action action-secondary" type="button" disabled={isUploading || isStarting} onClick={handleStartRecording}>
                    {isStarting ? "마이크 연결 중…" : "다시 녹음하기"}
                  </button>
                </>
              ) : (
                <button className={isRecording ? "action action-hangup" : "action action-primary"} type="button"
                  disabled={isStarting || isFinishing}
                  onClick={isRecording ? handleStopRecording : handleStartRecording}>
                  {isRecording ? "수화기 내려놓기" : isFinishing ? "녹음을 정리하는 중…" : isStarting ? "마이크 연결 중…" : "녹음 시작"}
                </button>
              )}
              {errorMessage && <p className="hint" role="alert">{errorMessage}</p>}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
