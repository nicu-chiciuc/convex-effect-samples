// The typed references of the app, for the server and for clients. Add a
// line here for each new group, in the value and in the type.
import { type GroupSpec, Refs, Spec } from "@confect/core";
import digestSpec from "./digest.spec";
import messagesSpec from "./messages.spec";

// `Spec.fromGroups` returns a spec without the types of its groups. Confect's
// codegen writes this same type for it.
export const spec = Spec.fromGroups({ digest: digestSpec, messages: messagesSpec }) as Spec.Spec<{
  readonly digest: GroupSpec.NamedAt<typeof digestSpec, "digest">;
  readonly messages: GroupSpec.NamedAt<typeof messagesSpec, "messages">;
}>;

export const refs = Refs.make(spec);
