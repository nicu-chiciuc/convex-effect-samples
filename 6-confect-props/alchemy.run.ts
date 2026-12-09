import * as Convex from "@alchemy.run/convex";
import type { GroupSpec } from "@confect/core";
import * as Alchemy from "alchemy";
import * as Config from "effect/Config";
import * as Effect from "effect/Effect";
import convexSchema from "./confect/_generated/convexSchema";
import crons from "./confect/crons";
import digestSpec from "./confect/digest.spec";
import messagesSpec from "./confect/messages.spec";

// One Confect group as a module of the app. `confect codegen` builds the
// functions of a group from its spec and its Layer, and holds them in one
// object: the default export of `registeredFunctions/<name>.ts`. The spec
// says the names of the functions and the runtime. The Layer is not loaded
// here.
const group = (name: string, spec: GroupSpec.AnyWithProps) =>
  Convex.moduleFile(import.meta.resolve(`./confect/_generated/registeredFunctions/${name}.ts`), {
    runtime: spec.runtime === "Node" ? "node" : "default",
    record: "default",
    functions: Object.keys(spec.functions),
  });

export default Alchemy.Stack(
  "ConfectPropsSample",
  {
    providers: Convex.providers(),
    // State is a set of local files in ./.alchemy. Keep it local for this sample.
    state: Alchemy.localState(),
  },
  Effect.gen(function* () {
    const url = yield* Config.String("CONVEX_SELF_HOSTED_URL");
    const adminKey = yield* Config.Redacted("CONVEX_SELF_HOSTED_ADMIN_KEY");
    // Changes when the backend starts with empty data, so the push runs again.
    const dataRevision = yield* Config.String("BACKEND_DATA_REVISION");

    // No convex/ folder. Each part of the Confect app is one prop.
    const functions = yield* Convex.Functions("Functions", {
      backend: { url, adminKey, dataRevision },
      // `confect/tables/`: Confect makes the schema of Convex from the tables.
      schema: convexSchema,
      // `confect/*.spec.ts` and `confect/*.impl.ts`: one module for each group.
      modules: {
        messages: group("messages", messagesSpec),
        digest: group("digest", digestSpec),
      },
      // `confect/crons.ts`: Confect keeps the jobs as the list of Convex.
      crons: crons.convexCronJobs,
      // `confect/http.ts`: its default export is the HTTP router of Convex.
      http: Convex.moduleFile(import.meta.resolve("./confect/http.ts")),
    });

    return { url: functions.url };
  }),
);
