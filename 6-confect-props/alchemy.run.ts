import * as Convex from "@alchemy.run/convex";
import * as Confect from "@confect/cli/api";
import * as Alchemy from "alchemy";
import * as Config from "effect/Config";
import * as Effect from "effect/Effect";
import { fileURLToPath, pathToFileURL } from "node:url";

// `import()` of a file that the codegen wrote in this deploy.
const load = (file: string) => Effect.promise(() => import(pathToFileURL(file).href));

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

    // Confect's codegen, run in this process (patches/@confect__cli@11.1.0.patch).
    // It writes confect/_generated and nothing else, and says which modules
    // the app has.
    const app = yield* Confect.generate({ projectRoot: fileURLToPath(new URL(".", import.meta.url)) }).pipe(
      Effect.orDie,
    );
    if (app.auth !== undefined) {
      return yield* Effect.die(new Error("confect/auth.ts is not passed to Convex.Functions in this sample."));
    }

    const modules = Object.fromEntries(
      app.modules.map((module) => {
        if (module.experimental_reuseContext) {
          throw new Error(`${module.name}: experimental_reuseContext is not passed to Convex.Functions in this sample.`);
        }
        return [
          module.name,
          Convex.moduleFile(module.registeredFunctions, {
            runtime: module.runtime === "Node" ? "node" : "default",
            record: "default",
            functions: module.functionNames,
          }),
        ];
      }),
    );

    // No convex/ folder. Each part of the Confect app is one prop.
    const functions = yield* Convex.Functions("Functions", {
      backend: { url, adminKey, dataRevision },
      schema: (yield* load(app.convexSchema)).default,
      modules,
      ...(app.crons === undefined ? {} : { crons: (yield* load(app.crons)).default.convexCronJobs }),
      ...(app.http === undefined ? {} : { http: Convex.moduleFile(app.http) }),
    });

    return { url: functions.url };
  }),
);
