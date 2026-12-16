import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,
  voiceMessages: defineTable({
    storageId: v.id("_storage"),
    duration: v.number(),
    // 기존 녹음에 작성자 ID가 없어도 스키마를 적용할 수 있게 선택 필드로 둡니다.
    userId: v.optional(v.id("users")),
  }).index("by_user", ["userId"]),
});
