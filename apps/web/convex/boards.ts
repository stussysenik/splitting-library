import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getBoards = query({
  handler: async (ctx) => {
    return await ctx.db.query("boards").collect();
  },
});

export const saveBoard = mutation({
  args: {
    id: v.string(),
    name: v.string(),
    tree: v.any(),
    canvasPreset: v.any(),
    origin: v.object({ x: v.number(), y: v.number() }),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("boards")
      .withIndex("by_client_id", (q) => q.eq("id", args.id))
      .unique();

    const data = { ...args, lastModified: Date.now() };

    if (existing) {
      await ctx.db.patch(existing._id, data);
    } else {
      await ctx.db.insert("boards", data);
    }
  },
});

export const getWorkspace = query({
  handler: async (ctx) => {
    return await ctx.db.query("workspaceState").first();
  },
});

export const updateWorkspace = mutation({
  args: {
    activeBoardId: v.string(),
    boardOrder: v.array(v.string()),
    viewport: v.any(),
    theme: v.any(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("workspaceState").first();
    if (existing) {
      await ctx.db.patch(existing._id, args);
    } else {
      await ctx.db.insert("workspaceState", args);
    }
  },
});
