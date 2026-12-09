import * as Confect from "@alchemy.run/convex/Confect";
import { HttpRouter as ConfectHttpRouter } from "@confect/server";
import * as Effect from "effect/Effect";
import * as HttpRouter from "effect/http/HttpRouter";
import * as HttpServerResponse from "effect/http/HttpServerResponse";
import { refs } from "./refs";
import { QueryRunner } from "./server";

// Confect makes the HTTP router of Convex from routes for Effect's `HttpRouter`.
const router = ConfectHttpRouter.make(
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

export class Http extends Confect.HttpModule<Http>()({ main: import.meta.url }, router) {}
