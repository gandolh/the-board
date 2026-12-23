import type { ErrorBody } from "@brief-board/shared";
import { RUN_OF_ANOTHER, SPRINT_CLOSED } from "@brief-board/shared";
import { hasZodFastifySchemaValidationErrors, isResponseSerializationError } from "@fastify/type-provider-zod";
import type { FastifyError } from "fastify";
import fp from "fastify-plugin";
import { RunOfAnotherError, SprintClosedError } from "../db/store.js";
import { ApiError } from "../lib/api-error.js";

const INTERNAL: ErrorBody = { code: "internal", message: "the board hit an error; see its log" };

declare module "fastify" {
  interface FastifyContextConfig {
    badParams?: ErrorBody;
  }
}

export const errors = fp(
  async (app) => {
    app.setErrorHandler((error: FastifyError | Error, request, reply) => {
      if (hasZodFastifySchemaValidationErrors(error)) {
        const params = error.validationContext === "params";
        const badParams = request.routeOptions.config.badParams;
        if (params && badParams) return reply.status(400).send(badParams);
        const issue = error.validation[0];
        const path = (issue?.instancePath ?? "").replace(/^\//, "").replaceAll("/", ".");
        const message = issue ? `${path || "request"}: ${issue.message}` : "invalid request";
        return reply.status(400).send({ code: "invalid_request", message } satisfies ErrorBody);
      }
      if (error instanceof ApiError) return reply.status(error.status).send(error.body);
      if (error instanceof SprintClosedError)
        return reply.status(409).send({ code: SPRINT_CLOSED, message: error.message } satisfies ErrorBody);
      if (error instanceof RunOfAnotherError)
        return reply.status(409).send({ code: RUN_OF_ANOTHER, message: error.message } satisfies ErrorBody);
      if (isResponseSerializationError(error)) {
        request.log.error({ method: request.method, url: request.url }, "a reply failed its response schema");
        return reply.status(500).send(INTERNAL);
      }
      const status = "statusCode" in error ? error.statusCode : undefined;
      if (status !== undefined && status >= 400 && status < 500)
        return reply.status(status).send({ code: "invalid_request", message: error.message } satisfies ErrorBody);
      request.log.error({ err: error }, "unhandled error");
      return reply.status(500).send(INTERNAL);
    });
  },
  { name: "errors" },
);
