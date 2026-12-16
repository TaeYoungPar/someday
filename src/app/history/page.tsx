"use client";

import Link from "next/link";
import { useConvexAuth, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import AnonymousLogin from "../AnonymousLogin";
import { BottomNav, Brand } from "../ui/PhoneUI";

export default function HistoryPage() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const [view, setView] = useState<"sent" | "received">("sent");
  // 인증된 사용자가 남긴 전화 탭을 열었을 때만 서버 조회를 구독합니다.
  const messages = useQuery(api.voiceMessages.list, isAuthenticated && view === "sent" ? {} : "skip");

  return (
    <main className="scene scene-paper">
      <div className="content phone-flow history-flow">
        <Brand current="history" />
        <div className="copy"><h1>통화 기록</h1></div>
        <div className="history-switch" role="group" aria-label="기록 종류">
          <button type="button" aria-pressed={view === "received"} onClick={() => setView("received")}>받은 전화</button>
          <button type="button" aria-pressed={view === "sent"} onClick={() => setView("sent")}>남긴 전화</button>
        </div>
        <div className="history-body">
          {view === "received" ? (
            <p className="hint">아직 받은 전화 기록이 없어요.</p>
          ) : isLoading ? (
            <p role="status">연결을 확인하고 있어요.</p>
          ) : !isAuthenticated ? (
            <div className="actions"><p>내가 남긴 전화를 보려면 익명으로 시작해 주세요.</p><AnonymousLogin /></div>
          ) : messages === undefined ? (
            <p role="status">전화를 불러오는 중이에요.</p>
          ) : messages.length === 0 ? (
            <div className="actions"><p>아직 남긴 전화가 없어요.</p><Link className="action action-primary" href="/call">첫 전화 남기기</Link></div>
          ) : (
            <ul className="history-list">
              {messages.map((message) => (
                <li className="history-item" key={message._id}>
                  <div className="history-meta">
                    <time dateTime={new Date(message.createdAt).toISOString()}>
                      {new Date(message.createdAt).toLocaleString("ko-KR", {
                        timeZone: "Asia/Seoul", month: "numeric", day: "numeric",
                        hour: "2-digit", minute: "2-digit",
                      })}
                    </time>
                    <span>{new Date(Math.floor(message.duration) * 1000).toISOString().slice(14, 19)}</span>
                  </div>
                  {message.audioUrl ? <audio controls preload="none" src={message.audioUrl} aria-label="남긴 전화 재생" /> : <p>음성 파일을 찾을 수 없어요.</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
        <BottomNav current="history" />
      </div>
    </main>
  );
}
