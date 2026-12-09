import * as Convex from "@alchemy.run/convex/Server";
import * as Schema from "effect/Schema";

export class Sha256 extends Convex.Action<Sha256>()("digest:sha256", {
  args: Schema.Struct({ channel: Schema.String }),
  returns: Schema.String,
}) {}
