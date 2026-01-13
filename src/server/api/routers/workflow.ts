import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";
import { db } from "@/lib/db";

export const workflowRouter = createTRPCRouter({
  // Get all workflows for the user
  getAll: protectedProcedure.query(async ({ ctx }) => {
    const workflows = await db.workflow.findMany({
      where: { userId: ctx.userId },
      orderBy: { updatedAt: "desc" },
    });
    return workflows;
  }),

  // Get single workflow by ID
  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const workflow = await db.workflow.findUnique({
        where: { id: input.id, userId: ctx.userId },
      });

      if (!workflow) {
        throw new Error("Workflow not found");
      }

      return workflow;
    }),

  // Create new workflow
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().optional(),
        nodes: z.any().optional(),
        edges: z.any().optional(),
        viewport: z.any().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const workflow = await db.workflow.create({
        data: {
          userId: ctx.userId,
          name: input.name || "Untitled Workflow",
          nodes: input.nodes || [],
          edges: input.edges || [],
          viewport: input.viewport || null,
        },
      });

      return workflow;
    }),

  // Update workflow
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().optional(),
        nodes: z.any().optional(),
        edges: z.any().optional(),
        viewport: z.any().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const workflow = await db.workflow.update({
        where: { id: input.id, userId: ctx.userId },
        data: {
          ...(input.name !== undefined && { name: input.name }),
          ...(input.nodes !== undefined && { nodes: input.nodes }),
          ...(input.edges !== undefined && { edges: input.edges }),
          ...(input.viewport !== undefined && { viewport: input.viewport }),
        },
      });

      return workflow;
    }),

  // Delete workflow
  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await db.workflow.delete({
        where: { id: input.id, userId: ctx.userId },
      });

      return { success: true };
    }),
});
