"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth } from "convex/react";
import { useRef, useState } from "react";

export default function AnonymousLogin() {
  const { signIn } = useAuthActions();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const pendingRef = useRef(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 첫 사용 시 이름이나 비밀번호 없이 Convex 사용자와 세션을 만듭니다.
  async function handleSignIn() {
    if (pendingRef.current || isAuthenticated || isLoading) return;
    pendingRef.current = true;
    setIsSigningIn(true);
    setErrorMessage(null);
    try {
      const result = await signIn("anonymous");
      if (!result.signingIn) {
        setErrorMessage("연결하지 못했어요. 다시 시도해 주세요.");
      }
    } catch (error) {
      console.error("익명 로그인 실패:", error);
      setErrorMessage("연결하지 못했어요. 다시 시도해 주세요.");
    } finally {
      pendingRef.current = false;
      setIsSigningIn(false);
    }
  }

  if (isLoading) return <p className="hint" role="status">연결 확인 중…</p>;
  if (isAuthenticated) return <p className="hint" role="status">목소리를 남길 준비가 되었어요.</p>;

  return (
    <>
      <button
        type="button"
        className="action action-primary"
        onClick={handleSignIn}
        disabled={isSigningIn}
      >
        {isSigningIn ? "연결 중…" : "익명으로 시작하기"}
      </button>
      {errorMessage && <p className="hint" role="alert">{errorMessage}</p>}
    </>
  );
}
