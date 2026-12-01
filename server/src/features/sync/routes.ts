import { syncRequestSchema, syncResponseSchema } from "@brief-board/shared";
import type { FastifyPluginAsyncZod } from "@fastify/type-provider-zod";
import type { Store } from "../../db/store.js";
import { runSync } from "./service.js";

interface SyncOptions {
  store: Store;
}

export const syncRoutes: FastifyPluginAsyncZod<SyncOptions> = async (app, { store }) => {
  app.post(
    "/api/sync",
    {
      bodyLimit: 10 * 1024 * 1024,
      schema: { body: syncRequestSchema, response: { 200: syncResponseSchema } },
    },
    (request) => runSync(store, request.body),
  );
};
