"use client";

import { ConvexAuthNextjsProvider } from "@convex-dev/auth/nextjs";
import { ConvexReactClient } from "convex/react";
import type { ReactNode } from "react";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
const convex = convexUrl ? new ConvexReactClient(convexUrl) : null;

export default function ConvexClientProvider({ children }: { children: ReactNode }) {
  if (!convex) {
    return <main className="scene scene-paper"><div className="content center">
      <h2>Convex 연결이 필요해요.</h2>
      <p>프로젝트 폴더에서 npx convex dev를 실행한 뒤 개발 서버를 다시 시작해 주세요.</p>
    </div></main>;
  }
  return <ConvexAuthNextjsProvider client={convex}>{children}</ConvexAuthNextjsProvider>;
}
