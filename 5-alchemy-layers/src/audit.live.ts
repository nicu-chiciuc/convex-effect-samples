import * as Convex from "@alchemy.run/convex/Server";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import { Audit } from "./audit/component.ts";
import { Entries, Latest } from "./audit/log.ts";
import { DirectEntries, LatestEntries } from "./audit.ts";

const LatestEntriesLive = Layer.succeed(
  LatestEntries,
  Effect.fn(function* ({ limit }) {
    // A call of the component: its name comes from `Audit`, its types from `Latest`.
    const entries = yield* Audit.run(Latest, { limit });
    return entries.map((entry) => ({
      action: entry.action,
      detail: entry.detail,
      at: entry._creationTime,
    }));
  }),
);

const DirectEntriesLive = Layer.succeed(
  DirectEntries,
  Effect.fn(function* () {
    // This handler has the database of the app. The table `entries` is in the
    // database of the component, so this finds nothing.
    return (yield* Entries.query().collect).length;
  }),
);

export const AuditLive = Layer.mergeAll(LatestEntriesLive, DirectEntriesLive);

export class AuditModule extends Convex.Module<AuditModule>()(
  { main: import.meta.url, functions: [LatestEntries, DirectEntries] },
  AuditLive,
) {}
