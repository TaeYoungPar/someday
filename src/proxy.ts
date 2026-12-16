import { convexAuthNextjsMiddleware } from "@convex-dev/auth/nextjs/server";

// 인증 요청과 세션 쿠키를 처리하는 Next.js 프록시입니다.
export default convexAuthNextjsMiddleware();

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)", "/api/:path*"],
};
