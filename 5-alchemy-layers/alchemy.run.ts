import * as Convex from "@alchemy.run/convex";
import * as Alchemy from "alchemy";
import * as RemovalPolicy from "alchemy/RemovalPolicy";
import * as Effect from "effect/Effect";
import { sha256 } from "./src/digest.live.ts";
import { add, list } from "./src/messages.live.ts";
import { Messages } from "./src/messages.ts";

export default Alchemy.Stack(
  "AlchemyLayersSample",
  {
    providers: Convex.providers(),
    // State is a set of local files in ./.alchemy. Keep it local for this sample.
    state: Alchemy.localState(),
  },
  Effect.gen(function* () {
    // A Convex project of its own. `alchemy destroy` deletes it with its data.
    const project = yield* Convex.Project("Project").pipe(RemovalPolicy.destroy());
    const deployment = yield* Convex.Deployment("Deployment", { project, type: "preview" });

    yield* Convex.Functions("Functions", {
      deployment,
      schema: [Messages],
      functions: [add, list, sha256],
    });

    return { url: deployment.url };
  }),
);
