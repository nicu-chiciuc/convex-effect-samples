import * as Convex from "@alchemy.run/convex/Server";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import { AddMessage, ListMessages, Messages } from "./messages.ts";

const AddMessageLive = Layer.succeed(
  AddMessage,
  Effect.fn(function* ({ channel, body }) {
    return yield* Messages.insert({ channel, body });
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
