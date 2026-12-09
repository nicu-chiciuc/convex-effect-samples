import { FunctionSpec, GroupSpec } from "@confect/core";
import * as Schema from "effect/Schema";
import { Id, messages } from "./model";

export default GroupSpec.make()
  .addFunction(
    FunctionSpec.publicMutation({
      name: "add",
      args: () => ({ channel: Schema.String, body: Schema.String }),
      returns: () => Id("messages"),
    }),
  )
  .addFunction(
    FunctionSpec.publicQuery({
      name: "list",
      args: () => ({ channel: Schema.String }),
      returns: () => Schema.Array(messages.Doc),
    }),
  );
