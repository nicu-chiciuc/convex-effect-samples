import * as Convex from "@alchemy.run/convex";
import * as Alchemy from "alchemy";
import * as RemovalPolicy from "alchemy/RemovalPolicy";
import * as Effect from "effect/Effect";

export default Alchemy.Stack(
  "ConfectAlchemySample",
  {
    providers: Convex.providers(),
    // State is a set of local files in ./.alchemy. Keep it local for this sample.
    state: Alchemy.localState(),
  },
  Effect.gen(function* () {
    // A Convex project of its own. `alchemy destroy` deletes it with its data.
    const project = yield* Convex.Project("Project").pipe(RemovalPolicy.destroy());
    const deployment = yield* Convex.Deployment("Deployment", { project, type: "preview" });

    // Bundles ./convex in this process and sends it to the backend.
    yield* Convex.Functions("Functions", {
      deployment,
      rootDir: ".",
    });

    return { url: deployment.url };
  }),
);
