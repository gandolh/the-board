import {
  leaveRequestSchema,
  leaveResponseSchema,
  ticketParamsSchema,
  visitRequestSchema,
  visitResponseSchema,
  visitsResponseSchema,
} from "@brief-board/shared";
import type { FastifyPluginAsyncZod } from "@fastify/type-provider-zod";
import type { Store } from "../../db/store.js";
import { BAD_TICKET_KEY, notFound, syncOwned } from "../../lib/api-error.js";
import { DEFAULT_AUTHOR } from "../../lib/author.js";

interface VisitOptions {
  store: Store;
}

const config = { badParams: BAD_TICKET_KEY };

export const visitRoutes: FastifyPluginAsyncZod<VisitOptions> = async (app, { store }) => {
  function refuseBacklog(key: string): void {
    const ticket = store.getTicket(key);
    if (!ticket) throw notFound(key);
    if (ticket.status === "backlog") throw syncOwned(key, "writes on it");
  }

  app.get("/api/visits", { schema: { response: { 200: visitsResponseSchema } } }, () => ({
    open: store.openVisits(),
    latest: store.latestVisits(),
  }));

  app.post(
    "/api/tickets/:key/visit",
    {
      config,
      schema: { params: ticketParamsSchema, body: visitRequestSchema, response: { 200: visitResponseSchema } },
    },
    (request) => {
      const { key } = request.params;
      refuseBacklog(key);
      return store.visit(key, request.body.agent, request.body.author ?? DEFAULT_AUTHOR);
    },
  );

  app.post(
    "/api/tickets/:key/leave",
    {
      config,
      schema: { params: ticketParamsSchema, body: leaveRequestSchema, response: { 200: leaveResponseSchema } },
    },
    (request) => {
      const { key } = request.params;
      refuseBacklog(key);
      return store.leave(key, request.body.agent);
    },
  );
};
