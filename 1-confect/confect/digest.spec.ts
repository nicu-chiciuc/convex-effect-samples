import { FunctionSpec, GroupSpec } from "@confect/core";
import * as Schema from "effect/Schema";

// makeNode() puts this group in the Node.js runtime.
export default GroupSpec.makeNode().addFunction(
  FunctionSpec.publicNodeAction({
    name: "sha256",
    args: () => ({ channel: Schema.String }),
    returns: () => Schema.String,
  }),
);
