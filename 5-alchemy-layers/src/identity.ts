import * as Convex from "@alchemy.run/convex/Server";
import * as Schema from "effect/Schema";

// Who calls: what the deployment made of the token of the request.
export class Whoami extends Convex.Query<Whoami>()("identity:whoami", {
  args: Schema.Struct({}),
  returns: Schema.NullOr(Schema.Struct({ subject: Schema.String, issuer: Schema.String })),
}) {}
