import { GroupSpec as GroupSpec_, Spec } from "@confect/core";
import digestSpec from "../digest.spec";
import messagesSpec from "../messages.spec";

/**
 * Function contract for the application, assembled from its group specs. Use it
 * to inspect the complete function tree without loading handler implementations
 * or evaluating the functions' schema factories.
 *
 * @category models
 */
const spec: Spec.Spec<{
  readonly digest: GroupSpec_.NamedAt<typeof digestSpec, "digest">;
  readonly messages: GroupSpec_.NamedAt<typeof messagesSpec, "messages">;
}> = Spec.fromGroups({
  ["digest"]: digestSpec,
  ["messages"]: messagesSpec,
}) as typeof spec;

export default spec;
