import * as Confect from "@alchemy.run/convex/Confect";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import messagesSpec from "./messages.spec";
import { messages } from "./model";
import { DatabaseReader, DatabaseWriter, FunctionImpl, GroupImpl, schema } from "./server";

const add = FunctionImpl.make(messagesSpec, "add", ({ channel, body }) =>
  Effect.gen(function* () {
    const writer = yield* DatabaseWriter;
    return yield* writer.table(messages).insert({ channel, body });
  }).pipe(Effect.orDie),
);

const list = FunctionImpl.make(messagesSpec, "list", ({ channel }) =>
  Effect.gen(function* () {
    const reader = yield* DatabaseReader;
    return yield* reader
      .table(messages)
      .index("by_channel", (q) => q.eq("channel", channel))
      .collect();
  }).pipe(Effect.orDie),
);

export const MessagesLive = GroupImpl.make(messagesSpec).pipe(
  Layer.provide(add),
  Layer.provide(list),
  GroupImpl.finalize,
);

export class MessagesModule extends Confect.Module<MessagesModule>()(
  { main: import.meta.url, spec: messagesSpec, schema },
  MessagesLive,
) {}
