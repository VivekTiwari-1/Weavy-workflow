import { createCallerFactory, createTRPCRouter } from "./trpc";
import { workflowRouter } from "./routers/workflow";

export const appRouter = createTRPCRouter({
  workflow: workflowRouter,
});

export type AppRouter = typeof appRouter;
export const createCaller = createCallerFactory(appRouter);
