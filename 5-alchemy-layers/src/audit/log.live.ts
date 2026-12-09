import * as Convex from "@alchemy.run/convex/Server";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import { Append, Entries, Latest, Trim } from "./log.ts";

const AppendLive = Layer.succeed(
  Append,
  Effect.fn(function* ({ action, detail }) {
    return yield* Entries.insert({ action, detail });
  }),
);

const LatestLive = Layer.succeed(
  Latest,
  Effect.fn(function* ({ limit }) {
    return yield* Entries.query((q) => q.order("desc")).take(limit);
  }),
);

const TrimLive = Layer.succeed(
  Trim,
  Effect.fn(function* ({ keep }) {
    const entries = yield* Entries.query((q) => q.order("desc")).collect;
    for (const entry of entries.slice(keep)) yield* Entries.delete(entry._id);
  }),
);

export const LogLive = Layer.mergeAll(AppendLive, LatestLive, TrimLive);

// A file of functions of the component. It is the same kind of class as a
// file of functions of the app.
export class LogModule extends Convex.Module<LogModule>()(
  { main: import.meta.url, functions: [Append, Latest, Trim] },
  LogLive,
) {}
