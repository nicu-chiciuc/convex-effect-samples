# Sample 5: functions from Layers, with no `convex/` folder (experiment)

This sample is sample 3 without the `convex/` folder. The stack gives the whole app to one `Convex.Functions`, and one push takes it.

## The props

A `convex/` folder has files that exist one time, files of functions that exist many times, and a `convex.json`. `Convex.Functions` has one prop for each.

| Prop | File of a Convex app | What you give it |
| --- | --- | --- |
| `schema` | `schema.ts` | the tables, as a list |
| `crons` | `crons.ts` | the jobs, each under its name: a schedule, a declaration, the arguments |
| `http` | `http.ts` | one `Convex.HttpModule` class: a Layer of routes for the `HttpRouter` of Effect |
| `auth` | `auth.config.ts` | the providers, as a list |
| `modules` | each file of functions, such as `messages.ts` | one `Convex.Module` class for each file, under the name of the file |
| `components` | `convex.config.ts` | the components, each under its name. This sample has none. |
| `node`, `bundler` | `convex.json` | the same keys as in the file. This sample has none. |

A thing with a name is a key of an object. So you cannot write two jobs, two modules or two components with one name. A thing without a name is an item of a list.

A key of `modules` is the name of the Convex module. The paths of the class start with it: `messages:add` is in the class under `messages`. The types refuse a class under another name. A name with a folder is a key in quotes, such as `"stats/channels"`.

The types also refuse a job for a function that no class in `modules` lists.

## The auth config

A hand-written `auth.config.ts` often reads `process.env.NAME`. The backend evaluates the file, so it reads the variable of the deployment. A value in `auth` has two forms for that reason:

- A text. Alchemy knows it at deploy. It can be the output of another resource. It is a part of the Alchemy state.
- `Convex.environmentVariable("NAME")`. It becomes `process.env.NAME` in the pushed module. The backend reads the variable. Set it with `env` of the same resource, or by hand.

This sample has one provider of the type `customJwt`. The issuer is a text. The key set comes from the variable `AUTH_JWKS`.

`keys.ts` makes a key pair for the sample and keeps it in `.env.keys.json`, which git ignores. The stack gives the public key to the deployment. `client.ts` signs a token with the private key. A real app gets its tokens from an identity provider.

## State of this sample

- **It deploys to the local backend, and all calls of `client.ts` answer.** `messages` and `identity` run in the default runtime of Convex. `digest` runs in Node.js.
- **The schema, the jobs and the auth config are data.** Alchemy reads them in the deploy process. It writes the three modules from them. No file of the app is bundled for them.
- **Each module of functions gets only the code of its own file.**
- **The cron job runs.** Convex runs `tick` at deploy, then each minute. It adds a message to the channel `cron`.
- **The HTTP routes answer.** A route handler runs as a Convex HTTP action. It calls the declared functions with `Convex.run`.
- **The deployment knows who calls.** `identity:whoami` answers `null` without a token. It answers the subject for a token that `keys.ts` signs.
- **The Alchemy code is a draft pull request.** `package.json` installs the preview packages of [Alchemy pull request 4284](https://github.com/alchemy-run/alchemy/pull/4284), commit `464b1e9`, which sits on top of pull request 4244. The URLs can stop working when the pull request changes or closes.

## Run it

The backend serves HTTP actions on its site port, 3211. The file in the repository root opens only port 3210. So start the backend with the extra file of this sample. Run this in the repository root:

```sh
pnpm install
COMPOSE_FILE=docker-compose.yml:5-alchemy-layers/docker-compose.http.yml pnpm backend:up
```

Then run these in this folder:

```sh
pnpm run deploy
pnpm call
```

## Files

```
5-alchemy-layers/
  package.json              you write this
  tsconfig.json             you write this
  docker-compose.http.yml   you write this: opens the site port of the local backend
  alchemy.run.ts            you write this: the stack, with `schema`, `crons`, `http`, `auth` and `modules`
  keys.ts                   you write this: the key pair of the sample, and a signer of tokens
  client.ts                 you write this
  src/
    messages.ts             you write this: the table and two declarations
    messages.live.ts        you write this: the Layer and `MessagesModule`
    digest.ts               you write this: one declaration
    digest.live.ts          you write this: the Layer and `DigestModule`, with `runtime: "node"`
    identity.ts             you write this: one declaration
    identity.live.ts        you write this: the Layer and `IdentityModule`
    http.ts                 you write this: two routes and `HttpModule`
```

A frontend imports `src/messages.ts`, `src/digest.ts` and `src/identity.ts`. These files hold no implementation.

## Props that this sample does not use

A component from npm, and a function that calls it:

```ts
import type { ComponentApi } from "@convex-dev/sharded-counter/_generated/component.js";

export const Counter = Convex.Component<ComponentApi>()("shardedCounter", {
  from: "@convex-dev/sharded-counter/convex.config",
});

// In the handler of a mutation:
yield* Convex.callMutation(Counter.api.public.add, { name: "hits", count: 1 });

// In the stack:
components: { shardedCounter: Counter },
```

The options of `convex.json`:

```ts
node: { nodeVersion: "22", externalPackages: ["sharp"] },
```

An app with `components` or `node.externalPackages` goes through a generated folder and the bundler of Convex. Alchemy picks that way itself.

## What does not work yet

- **The text values of `auth` and the data of the jobs are in the Alchemy state.** A job is its name, its schedule, the path of its function and its arguments. Do not put a secret in the arguments of a job.
- **A token of another issuer gets an error, not `null`.** The backend refuses the call before the function runs.
- **A cron schedule is a `Duration` or a `Cron` of Effect.** A `Duration` must be a whole number of seconds. A `Cron` must be in UTC, must start at the minute, and must not limit both the day of the month and the day of the week.
- **The Layer of the routes is not built at deploy.** So a route cannot bind another Alchemy resource yet.
- **A call of a component is checked only by the types.** The arguments and the result have no Effect schema. A function that calls a component which is not in `components` fails when it runs, not at deploy.
- **A component must come from a package.** A component in a folder of the app is refused. The `httpPrefix` and the `env` of a component have no prop yet.
- **Some faults stop the deploy, not the type check.** Examples: a Node.js module with a query, or a variable name in `auth` that cannot be a name. The error names the fault.
