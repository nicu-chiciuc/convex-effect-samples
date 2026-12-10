import * as Convex from "@alchemy.run/convex";
import * as Confect from "@alchemy.run/convex/Confect";
import * as Alchemy from "alchemy";
import * as RemovalPolicy from "alchemy/RemovalPolicy";
import * as Effect from "effect/Effect";
import crons from "./confect/crons";
import { DigestModule } from "./confect/digest.impl";
import { Http } from "./confect/http";
import { MessagesModule } from "./confect/messages.impl";
import { schema } from "./confect/server";

export default Alchemy.Stack(
  "ConfectModulesSample",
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
      schema: Confect.schema(schema),
      modules: {
        messages: MessagesModule,
        digest: DigestModule,
      },
      crons: crons.convexCronJobs,
      http: Http,
    });

    return { url: deployment.url };
  }),
);
