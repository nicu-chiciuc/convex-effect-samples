// Deployed by .github/workflows/sample-6.yml: the stage `prod` on each push to main, and a stage
// `pr-<number>` for each pull request. State is in the store `convex-effect-samples-state` of a
// Cloudflare account. A run needs CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID and
// CONVEX_ACCESS_TOKEN.
import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Convex from "@alchemy.run/convex";
import * as Confect from "@alchemy.run/convex/Confect";
import { withRunRecord } from "@samebase/alchemy-kit/run-record";
import * as Alchemy from "alchemy";
import * as RemovalPolicy from "alchemy/RemovalPolicy";
import * as Effect from "effect/Effect";
import crons from "./confect/crons";
import { DigestModule } from "./confect/digest.impl";
import { Http } from "./confect/http";
import { MessagesModule } from "./confect/messages.impl";
import { schema } from "./confect/server";

export default Alchemy.Stack(
  "nicu-chiciuc/convex-effect-samples/6-confect-modules",
  {
    providers: Convex.providers(),
    state: withRunRecord(Cloudflare.state({ workerName: "convex-effect-samples-state" })),
  },
  Effect.gen(function* () {
    const production = (yield* Alchemy.Stage) === "prod";
    const project = yield* Convex.Project("Project").pipe(
      production ? RemovalPolicy.protect() : RemovalPolicy.destroy(),
    );
    const deployment = yield* Convex.Deployment("Deployment", {
      project,
      ...(production
        ? { type: "prod", reference: "prod/sample-6", isDefault: true, deletionProtection: true }
        : { type: "preview" }),
    });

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
