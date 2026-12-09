import * as Convex from "@alchemy.run/convex/Server";
import * as Effect from "effect/Effect";
import * as HttpRouter from "effect/http/HttpRouter";
import { HttpServerRequest } from "effect/http/HttpServerRequest";
import * as HttpServerResponse from "effect/http/HttpServerResponse";
import * as Layer from "effect/Layer";
import * as Schema from "effect/Schema";
import { AddMessage, ListMessages } from "./messages.ts";

const Body = Schema.Struct({ body: Schema.String });

// Routes for the `HttpRouter` of Effect. A handler runs as a Convex HTTP
// action. It reads and writes through the declared functions.
const Routes = Layer.mergeAll(
  HttpRouter.add(
    "GET",
    "/channels/:channel/messages",
    Effect.gen(function* () {
      const { channel = "" } = yield* HttpRouter.params;
      const messages = yield* Convex.run(ListMessages, { channel });
      return yield* HttpServerResponse.json(messages.map((message) => message.body));
    }),
  ),
  HttpRouter.add(
    "POST",
    "/channels/:channel/messages",
    Effect.gen(function* () {
      const { channel = "" } = yield* HttpRouter.params;
      const request = yield* HttpServerRequest;
      const { body } = yield* Schema.decodeUnknownEffect(Body)(yield* request.json);
      const id = yield* Convex.run(AddMessage, { channel, body });
      return yield* HttpServerResponse.json({ id }, { status: 201 });
    }).pipe(
      // The typed failure of `messages:add`.
      Effect.catchTag("RateLimited", ({ retryAfter }) =>
        HttpServerResponse.json({ error: "RateLimited", retryAfter }, { status: 429 }),
      ),
    ),
  ),
);

// `http.ts` of Convex. Convex serves the routes on the site address of the deployment.
export class HttpModule extends Convex.HttpModule<HttpModule>()(
  { main: import.meta.url },
  Routes,
) {}
