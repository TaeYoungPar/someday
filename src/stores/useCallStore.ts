"use client";

import { create } from "zustand";

// 여러 화면 요소가 공유할 전화 진행 상태입니다. 서버 데이터는 Convex에서 직접 읽습니다.
type CallPhase = "idle" | "connecting" | "recording" | "preview" | "listening" | "ended";

type CallStore = {
  phase: CallPhase;
  setPhase: (phase: CallPhase) => void;
  reset: () => void;
};

export const useCallStore = create<CallStore>((set) => ({
  phase: "idle",
  setPhase: (phase) => set({ phase }),
  reset: () => set({ phase: "idle" }),
}));
