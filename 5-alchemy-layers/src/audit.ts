import * as Convex from "@alchemy.run/convex/Server";
import * as Schema from "effect/Schema";

// Functions of the app that read the audit log. A client calls these. Nobody
// outside the deployment calls a function of a component.
export const Entry = Schema.Struct({
  action: Schema.String,
  detail: Schema.String,
  // When the component stored the entry, in milliseconds.
  at: Schema.Number,
});

export class LatestEntries extends Convex.Query<LatestEntries>()("audit:latest", {
  args: Schema.Struct({ limit: Schema.Number }),
  returns: Schema.Array(Entry),
}) {}

// How many entries the app finds when it reads the table by itself.
export class DirectEntries extends Convex.Query<DirectEntries>()("audit:direct", {
  args: Schema.Struct({}),
  returns: Schema.Number,
}) {}
