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
| `components` | `convex.config.ts` | the components, each under its name: one that the app defines, and one from npm |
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

## The components

A component is a part of a deployment with its own database. The app calls its functions. Nobody outside the deployment calls them. This sample mounts two.

`audit` is a component that this app defines, in `src/audit/`. It is a smaller app. `Convex.Component` takes for it the props that `Convex.Functions` takes for the app: `schema`, `modules` and `crons`.

```ts
export const Audit = Convex.Component()("audit", {
  schema: [Entries],
  modules: { log: LogModule },
  crons: {
    trim: Convex.cronJob(Duration.hours(1), Trim, { keep: 100 }),
  },
});
```

`rateLimiter` is [`@convex-dev/rate-limiter`](https://www.convex.dev/components/rate-limiter) from npm, in `src/rate-limiter.ts`.

```ts
export const RateLimiter = Convex.Component<ComponentApi>()("rateLimiter", {
  from: "@convex-dev/rate-limiter/convex.config",
});
```

The stack mounts both with one prop: `components: { audit: Audit, rateLimiter: RateLimiter }`. `messages:add` calls both, in one transaction.

| | A component that the app defines | A component from npm |
| --- | --- | --- |
| Where the code is | in `src/audit/`: a table, declarations, a Layer, a `Convex.Module` class | in the package |
| What `Convex.Component` gets | `schema`, `modules`, `crons` | `from`: the import of the package's `convex.config` |
| How the app mounts it | a key of `components` | a key of `components` |
| How a handler calls it | `Audit.run(Append, { action, detail })` | `Convex.callMutation(RateLimiter.api.lib.rateLimit, { ... })` |
| What types the call | the declaration `Append`, which the app wrote | the type `ComponentApi`, which the package exports |
| Arguments and result | go through the Effect schemas of the declaration. A typed failure stays typed. | plain Convex values. No Effect schema reads them. |
| Who builds it | Alchemy | the bundler of Convex, from a generated folder |

A declaration of the component does not hold the name `audit`. Its path is `log:append`. The name is in `Audit` only, so the same files can be mounted under another name.

The types refuse a call of `Trim` from the app, because it is internal. They also refuse a call of a mutation of the component from a query of the app.

The app cannot read the table `entries` by itself. `audit:direct` tries it and finds 0 rows: a handler of the app has the database of the app. `audit:latest` reads the entries through the function `log:latest` of the component.

A component is not a whole app. The Convex CLI refuses Node.js code in a component, and the auth config belongs to the app. So `Convex.Component` has no `node` and no `auth`. It has no `http` yet: Convex can mount the routes of a component under a prefix, and that is not built here. A function of a component reads no variable of the deployment. It does know who calls the function of the app that called it.

## State of this sample

- **It deploys to Convex Cloud, and all calls of `client.ts` answer.** `messages` and `identity` run in the default runtime of Convex. `digest` runs in Node.js.
- **The schema, the jobs and the auth config are data.** Alchemy reads them in the deploy process. It writes the three modules from them. No file of the app is bundled for them.
- **Each module of functions gets only the code of its own file.**
- **The cron job runs.** Convex runs `tick` at deploy, then each minute. It adds a message to the channel `cron`.
- **The HTTP routes answer.** A route handler runs as a Convex HTTP action. It calls the declared functions with `Convex.run`.
- **The deployment knows who calls.** `identity:whoami` answers `null` without a token. It answers the subject for a token that `keys.ts` signs.
- **Both components answer, and one push takes them with the app.** `messages:add` writes an entry to the audit log. `audit:latest` reads it. The sixth message of a minute in one channel fails with `RateLimited`.
- **This push goes through a generated folder.** A component from npm needs the bundler of Convex. Alchemy picks that way itself and logs a warning. An app whose components are all its own goes through the bundler of Alchemy.
- **The Alchemy code is a draft pull request.** `package.json` installs the preview packages of [Alchemy pull request 4284](https://github.com/alchemy-run/alchemy/pull/4284), commit `39a08bf`, which sits on top of pull request 4244. The URLs can stop working when the pull request changes or closes.

## Run it

Run `pnpm install` in the repository root. Set `CONVEX_ACCESS_TOKEN` to an access token of your Convex team. Then run these in this folder:

```sh
pnpm run deploy
pnpm call
pnpm run destroy
```

The stack creates a Convex project of its own and a preview deployment in it, and returns the URL of the deployment. `pnpm call` reads this URL from the Alchemy state. It calls the HTTP routes on the `.convex.site` URL of the same deployment. `pnpm run destroy` deletes the project with its data.

## Files

```
5-alchemy-layers/
  package.json              you write this
  tsconfig.json             you write this
  alchemy.run.ts            you write this: the stack, with `schema`, `crons`, `http`, `auth`, `components` and `modules`
  keys.ts                   you write this: the key pair of the sample, and a signer of tokens
  client.ts                 you write this
  src/
    messages.ts             you write this: the table, two declarations and the failure `RateLimited`
    messages.live.ts        you write this: the Layer and `MessagesModule`. `messages:add` calls both components.
    audit/                  the component that the app defines
      log.ts                you write this: the table `entries` and three declarations
      log.live.ts           you write this: the Layer and `LogModule`
      component.ts          you write this: `Audit`, with `schema`, `modules` and `crons`
    audit.ts                you write this: two declarations of the app, `audit:latest` and `audit:direct`
    audit.live.ts           you write this: the Layer and `AuditModule`
    rate-limiter.ts         you write this: `RateLimiter`, the component from npm
    digest.ts               you write this: one declaration
    digest.live.ts          you write this: the Layer and `DigestModule`, with `runtime: "node"`
    identity.ts             you write this: one declaration
    identity.live.ts        you write this: the Layer and `IdentityModule`
    http.ts                 you write this: two routes and `HttpModule`
```

A frontend imports `src/messages.ts`, `src/audit.ts`, `src/digest.ts` and `src/identity.ts`. These files hold no implementation.

## Props that this sample does not use

The options of `convex.json`:

```ts
node: { nodeVersion: "22", externalPackages: ["sharp"] },
```

An app with a component from npm or with `node.externalPackages` goes through a generated folder and the bundler of Convex. Alchemy picks that way itself.

## What does not work yet

- **The text values of `auth` and the data of the jobs are in the Alchemy state.** A job is its name, its schedule, the path of its function and its arguments. Do not put a secret in the arguments of a job.
- **A token of another issuer gets an error, not `null`.** The backend refuses the call before the function runs.
- **A cron schedule is a `Duration` or a `Cron` of Effect.** A `Duration` must be a whole number of seconds. A `Cron` must be in UTC, must start at the minute, and must not limit both the day of the month and the day of the week.
- **The Layer of the routes is not built at deploy.** So a route cannot bind another Alchemy resource yet.
- **A call of a component from npm is checked only by the types.** The arguments and the result have no Effect schema.
- **A function that calls a component which is not in `components` fails when it runs, not at deploy.** This holds for both kinds.
- **A module of the app that calls `Audit` holds the code of the component too.** `Audit` names the classes of the component, and a class names its Layer. The code does not run in the app. It makes the bundle of the app larger.
- **A component that the app defines cannot mount a component, and has no HTTP routes.** The `httpPrefix` and the `env` of a component have no prop yet. A Layer of such a component cannot read `Config` or bind an Alchemy resource: the deploy stops and says so.
- **Some faults stop the deploy, not the type check.** Examples: a Node.js module with a query, or a variable name in `auth` that cannot be a name. The error names the fault.
