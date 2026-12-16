# Sample 6: Confect with no codegen (experiment)

This experiment uses [#4289](https://github.com/alchemy-run/alchemy/pull/4289) to deploy the Confect app from [sample 2](../2-confect-alchemy) without codegen. It adds a cron job and a [live HTTP route](https://adamant-caribou-409.convex.site/channels/general/messages). Each Confect group has a module class. [Sample 5](../5-alchemy-layers) uses the separate #4244 API and lists individual functions.

## The stack

```ts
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
```

`Confect` is `@alchemy.run/convex/Confect`.

## A group

The implementation file of a group is Confect's, plus one class:

```ts
export const MessagesLive = GroupImpl.make(messagesSpec).pipe(
  Layer.provide(add),
  Layer.provide(list),
  GroupImpl.finalize,
);

export class MessagesModule extends Confect.Module<MessagesModule>()(
  { main: import.meta.url, spec: messagesSpec, schema },
  MessagesLive,
) {}
```

The class reads the names, the kinds and the runtime of the functions from the spec. `digest.spec.ts` uses `GroupSpec.makeNode()`, so `DigestModule` runs in Node.js. The key in `modules` is the name of the Convex module.

When Convex loads the module, the class builds the functions of the group from the Layer. It calls the same functions of `@confect/server` as the file that `confect codegen` writes.

`http.ts` is the same: Confect's `HttpRouter.make(...)`, then `Confect.HttpModule`.

## What replaces `_generated/`

Three short files that you write:

| File | What it holds | In place of |
| --- | --- | --- |
| `confect/model.ts` | the tables with their names, and `Id` | `_generated/tables/`, `_generated/id.ts`, `_generated/tableNames.ts` |
| `confect/server.ts` | the `DatabaseSchema`, and `FunctionImpl`, `GroupImpl` and the services typed by it | `_generated/schema.ts`, `_generated/server.ts`, `_generated/services.ts` |
| `confect/refs.ts` | the spec of the app, and `refs` | `_generated/spec.ts`, `_generated/refs.ts` |

`model.ts` and `refs.ts` hold nothing from `@confect/server`, so a client can import them. `client.ts` uses `refs` with `HttpClient` of `@confect/js`, as in samples 1 and 2.

`server.ts` holds only the services that this app uses. The other services of Confect follow the same pattern.

A new table is one line in `model.ts` and one in `server.ts`. A new group is one line in `refs.ts`, one class, and one key in `modules`. With codegen, a new file is enough.

## Live

The `prod` stage uses a protected Convex production deployment with no expiration. Local, CI and pull request stages use separate preview deployments.

- Deployment: https://adamant-caribou-409.convex.cloud
- HTTP route: https://adamant-caribou-409.convex.site/channels/general/messages

The workflow `.github/workflows/sample-6.yml` deploys it with the shared deploy workflow of Samebase. A push to `main` deploys `prod`. A pull request that changes the sample deploys the stage `pr-<number>`, and closing the pull request destroys that stage.

The Alchemy state is in a Cloudflare state store, the Worker `convex-effect-samples-state`, and not in a local folder. `alchemy.run.ts` names it in `Cloudflare.state(...)`. The project and its deployment are in a Convex team for tests.

To call the live deployment from this folder:

```sh
CONVEX_URL=https://adamant-caribou-409.convex.cloud pnpm call
```

Each call adds one more message, so the list and the hash grow after the first call.

## Run your own copy

In the repository root:

```sh
pnpm install
```

A deploy needs three variables:

- `CONVEX_ACCESS_TOKEN`: an access token of your Convex team.
- `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`: a Cloudflare account for the state store. The first deploy to an account without the store asks to create it.

To keep the state in local files instead, put `Alchemy.localState()` in place of the `state` line of `alchemy.run.ts`.

In this folder:

```sh
pnpm run deploy
CONVEX_URL=<the url that the deploy prints> pnpm call
```

`pnpm call` calls the HTTP route on the `.convex.site` URL of the same deployment.

Output of `pnpm call` on a new deployment:

```
messages:add -> j57es7yh9dejb4gmk08aww14958krvp6
messages:list -> [ 'hello' ]
digest:sha256 -> 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824
cron job tick -> 1 messages in the channel cron
GET /channels/general/messages -> 200 [ 'hello' ]
```

The first three lines are the results of samples 1 and 2. A second `pnpm run deploy` ends with `Plan: no changes`.

To delete your local stage’s project and its data, run the following command. The production project is protected.

```sh
pnpm run destroy
```

## Files

```
6-confect-modules/
  package.json                  you write this
  tsconfig.json                 you write this
  alchemy.run.ts                you write this: the stack
  client.ts                     you write this
  confect/
    tables/messages.ts          you write this, as in samples 1 and 2
    model.ts                    you write this: named tables and `Id`
    server.ts                   you write this: the schema, the builders, the services
    refs.ts                     you write this: the spec of the app and `refs`
    messages.spec.ts            you write this, as in samples 1 and 2, with imports from `model.ts`
    messages.impl.ts            you write this: the Layer and `MessagesModule`
    digest.spec.ts              you write this, as in samples 1 and 2
    digest.impl.ts              you write this: the Layer and `DigestModule`
    crons.ts                    you write this: the jobs of Confect
    http.ts                     you write this: the router and `Http`
  .alchemy/                     logs of `alchemy deploy`. Not in git. The state is in the Cloudflare store
```

No file is generated.

## What does not fit yet

- `Spec.fromGroups` of Confect returns a spec without the types of its groups. `refs.ts` writes the type by hand, as an assertion. Confect's codegen writes the same type.
- `ConvexFunctionDefinitions.buildForGroup`, which the class calls, is marked internal in `@confect/server`.
- A group with subgroups, or with `experimental_reuseContext`, stops the deploy with an error. Confect's root dependencies (`confect/dependencies.*.ts`) are not covered.
- Components. Confect's `components.ts` comes from codegen too.
- `crons.convexCronJobs` is Convex's list of jobs, so the types do not check the jobs against `modules`.

## Limits

- Nothing checks the types at deploy. Run `pnpm typecheck`.
- The Cloudflare state store holds what Alchemy knows about the project and the deployment, credentials included.
- The Alchemy code is a draft pull request. `package.json` installs the preview packages of [Alchemy pull request 4289](https://github.com/alchemy-run/alchemy/pull/4289), commit `d0bdb46`, which sits on top of pull requests 4284 and 4244. The URLs can stop working when the pull request changes or closes.
