import {
  blockedCount,
  boardQuerySchema,
  boardResponseSchema,
  doneQuerySchema,
  doneResponseSchema,
  headerResponseSchema,
  needsQuerySchema,
  needsResponseSchema,
} from "@brief-board/shared";
import type { FastifyPluginAsyncZod } from "@fastify/type-provider-zod";
import type { Store } from "../../db/store.js";

interface BoardOptions {
  store: Store;
}

export const boardRoutes: FastifyPluginAsyncZod<BoardOptions> = async (app, { store }) => {
  app.get(
    "/api/board",
    { schema: { querystring: boardQuerySchema, response: { 200: boardResponseSchema } } },
    (request) => {
      const { number, startedOn } = store.activeSprint();
      return { sprint: { number, startedOn }, lanes: store.board(request.query.doneDays, request.query.tag) };
    },
  );

  // Done is never counted, so the board is read without its days of Done.
  app.get("/api/header", { schema: { response: { 200: headerResponseSchema } } }, () => {
    const { number, startedOn } = store.activeSprint();
    return { sprint: { number, startedOn }, blocked: blockedCount(store.board(0)) };
  });

  app.get(
    "/api/done",
    { schema: { querystring: doneQuerySchema, response: { 200: doneResponseSchema } } },
    (request) => ({
      tickets: store.olderDone(request.query.olderThanDays, request.query.tag),
    }),
  );

  app.get(
    "/api/needs",
    { schema: { querystring: needsQuerySchema, response: { 200: needsResponseSchema } } },
    (request) => ({
      needs: store.needs(request.query.project),
    }),
  );
};
