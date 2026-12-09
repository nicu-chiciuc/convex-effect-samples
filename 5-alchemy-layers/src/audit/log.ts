import * as Convex from "@alchemy.run/convex/Server";
import * as Schema from "effect/Schema";

// The table of the component. It is in the database of the component, not
// in the database of the app.
export const Entries = Convex.Table(
  "entries",
  Schema.Struct({
    action: Schema.String,
    detail: Schema.String,
  }),
);

// The functions of the component. A path names the module and the function.
// It does not hold the name that the app mounts the component under.
export class Append extends Convex.Mutation<Append>()("log:append", {
  args: Schema.Struct({ action: Schema.String, detail: Schema.String }),
  returns: Entries.Id,
}) {}

export class Latest extends Convex.Query<Latest>()("log:latest", {
  args: Schema.Struct({ limit: Schema.Number }),
  returns: Schema.Array(Entries.Document),
}) {}

// Only the job of the component runs it. The app cannot call an internal
// function of a component.
export class Trim extends Convex.Mutation<Trim>()("log:trim", {
  args: Schema.Struct({ keep: Schema.Number }),
  internal: true,
}) {}
