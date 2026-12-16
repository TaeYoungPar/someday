import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// 개발 단계: 업로드할 임시 주소를 발급합니다.
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    if (!(await getAuthUserId(ctx))) throw new Error("먼저 익명으로 시작해 주세요.");
    return await ctx.storage.generateUploadUrl();
  },
});

// 음성 파일 ID와 초 단위 길이를 저장합니다.
export const save = mutation({
  args: { storageId: v.id("_storage"), duration: v.number() },
  handler: async (ctx, args) => {
    // 작성자 ID는 브라우저 입력 대신 서버에서 검증한 로그인 세션에서 읽습니다.
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("먼저 익명으로 시작해 주세요.");
    if (!Number.isFinite(args.duration) || args.duration <= 0 || args.duration > 60) {
      throw new Error("녹음 시간은 0초 초과, 60초 이하여야 합니다.");
    }
    const file = await ctx.db.system.get(args.storageId);
    if (!file) throw new Error("업로드된 음성 파일이 없어요.");
    return await ctx.db.insert("voiceMessages", {
      storageId: args.storageId,
      duration: args.duration,
      userId,
    });
  },
});

// 현재 사용자의 최신 20개 음성만 반환합니다.
export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    // 사용자 인덱스를 사용해 현재 계정의 녹음만 조회합니다.
    const messages = await ctx.db.query("voiceMessages")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(20);
    return await Promise.all(messages.map(async (message) => ({
      _id: message._id,
      createdAt: message._creationTime,
      duration: message.duration,
      audioUrl: await ctx.storage.getUrl(message.storageId),
    })));
  },
});
