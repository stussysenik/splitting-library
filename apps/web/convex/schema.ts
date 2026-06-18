import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  boards: defineTable({
    id: v.string(), // Client-side generated ID
    name: v.string(),
    tree: v.any(), // SplitNode tree
    canvasPreset: v.any(),
    origin: v.object({
      x: v.number(),
      y: v.number(),
    }),
    lastModified: v.number(),
  }).index("by_client_id", ["id"]),

  workspaceState: defineTable({
    activeBoardId: v.string(),
    boardOrder: v.array(v.string()),
    viewport: v.object({
      pan: v.object({ x: v.number(), y: v.number() }),
      zoom: v.number(),
      guides: v.array(v.any()),
    }),
    theme: v.any(),
  }),
});
