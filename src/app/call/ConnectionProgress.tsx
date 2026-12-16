"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getRingback, playRingback, ringbackDuration } from "./ringback";

export default function ConnectionProgress() {
  const router = useRouter();

  useEffect(() => {
    const audio = getRingback();
    function openRecorder() {
      router.replace("/call/record");
    }

    audio.addEventListener("ended", openRecorder);
    if (audio.ended) {
      openRecorder();
    } else {
      playRingback();
    }
    // 무음, 자동 재생 제한, 오디오 로딩 실패 시에도 녹음 화면으로 넘어갑니다.
    const fallback = window.setTimeout(openRecorder, ringbackDuration + 100);
    return () => {
      window.clearTimeout(fallback);
      audio.removeEventListener("ended", openRecorder);
      audio.pause();
      audio.currentTime = 0;
    };
  }, [router]);

  return <p className="dial-tone" role="status">잠시 후 녹음 화면으로 넘어가요.</p>;
}
