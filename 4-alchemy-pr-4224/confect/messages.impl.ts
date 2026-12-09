import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import { FunctionImpl, GroupImpl } from "./_generated/server";
import { DatabaseReader, DatabaseWriter } from "./_generated/services";
import messagesTable from "./_generated/tables/messages";
import messagesSpec from "./messages.spec";

const add = FunctionImpl.make(messagesSpec, "add", ({ channel, body }) =>
  Effect.gen(function* () {
    const writer = yield* DatabaseWriter;
    return yield* writer.table(messagesTable).insert({ channel, body });
  }).pipe(Effect.orDie),
);

const list = FunctionImpl.make(messagesSpec, "list", ({ channel }) =>
  Effect.gen(function* () {
    const reader = yield* DatabaseReader;
    return yield* reader
      .table(messagesTable)
      .index("by_channel", (q) => q.eq("channel", channel))
      .collect();
  }).pipe(Effect.orDie),
);

export default GroupImpl.make(messagesSpec).pipe(
  Layer.provide(add),
  Layer.provide(list),
  GroupImpl.finalize,
);
