import * as Convex from "@alchemy.run/convex/Server";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import { Audit } from "./audit/component.ts";
import { Append } from "./audit/log.ts";
import { AddMessage, ListMessages, Messages, RateLimited } from "./messages.ts";
import { RateLimiter } from "./rate-limiter.ts";

const AddMessageLive = Layer.succeed(
  AddMessage,
  Effect.fn(function* ({ channel, body }) {
    // The component from npm. A call names a reference of its `api`, and the
    // arguments and the result have the types of the package.
    const limit = yield* Convex.callMutation(RateLimiter.api.lib.rateLimit, {
      name: "messages:add",
      key: channel,
      config: { kind: "fixed window", rate: 5, period: 60_000 },
    });
    if (!limit.ok) return yield* new RateLimited({ channel, retryAfter: limit.retryAfter });

    const id = yield* Messages.insert({ channel, body });
    // The component of this app. A call names a declaration of the component.
    // All three writes are one transaction.
    yield* Audit.run(Append, { action: "messages:add", detail: `${channel}: ${body}` });
    return id;
  }),
);

const ListMessagesLive = Layer.succeed(
  ListMessages,
  Effect.fn(function* ({ channel }) {
    return yield* Messages.query((q) => q.withIndex("by_channel", (r) => r.eq("channel", channel)))
      .collect;
  }),
);

export const MessagesLive = Layer.mergeAll(AddMessageLive, ListMessagesLive);

// A file of functions: the declarations and the Layer that implements them.
// The stack gives it the name `messages`, which the paths start with.
export class MessagesModule extends Convex.Module<MessagesModule>()(
  { main: import.meta.url, functions: [AddMessage, ListMessages] },
  MessagesLive,
) {}
