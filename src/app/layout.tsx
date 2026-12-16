import { ConvexAuthNextjsServerProvider } from "@convex-dev/auth/nextjs/server";
import type { Metadata } from "next";
import "./globals.css";
import ConvexClientProvider from "./ConvexClientProvider";

export const metadata: Metadata = {
  title: "언젠가 | 목소리로 남기는 전화",
  description: "누군가에게 닿을지 모르는 목소리를 남기고, 도착한 목소리를 들어보세요.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>
        {/* 서버에서 읽은 인증 상태를 클라이언트 Convex 연결로 전달합니다. */}
        {process.env.NEXT_PUBLIC_CONVEX_URL ? (
          <ConvexAuthNextjsServerProvider>
            <ConvexClientProvider>{children}</ConvexClientProvider>
          </ConvexAuthNextjsServerProvider>
        ) : (
          <ConvexClientProvider>{children}</ConvexClientProvider>
        )}
      </body>
    </html>
  );
}
