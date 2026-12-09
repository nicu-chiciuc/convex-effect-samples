import { HttpRouter as ConfectHttpRouter } from "@confect/server";
import * as Effect from "effect/Effect";
import * as HttpRouter from "effect/http/HttpRouter";
import * as HttpServerResponse from "effect/http/HttpServerResponse";
import refs from "./_generated/refs";
import { QueryRunner } from "./_generated/services";

// The default export is the HTTP router of Convex. Confect makes it from
// routes for Effect's `HttpRouter`.
export default ConfectHttpRouter.make(
  HttpRouter.add(
    "GET",
    "/channels/:channel/messages",
    Effect.gen(function* () {
      const { channel = "" } = yield* HttpRouter.params;
      const { runQuery } = yield* QueryRunner;
      const messages = yield* runQuery(refs.public.messages.list, { channel });
      return yield* HttpServerResponse.json(messages.map((message) => message.body));
    }).pipe(Effect.orDie),
  ),
);
