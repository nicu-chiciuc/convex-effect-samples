# Sample 5: functions from Layers, with no `convex/` folder (experiment)

This sample is sample 3 without the `convex/` folder. The stack gives the whole app to one `Convex.Functions`, and one push takes it.

## The props

A `convex/` folder has files that exist one time, and files of functions that exist many times. `Convex.Functions` has one prop for each.

| Prop | File in a `convex/` folder | What you give it |
| --- | --- | --- |
| `schema` | `schema.ts` | the tables |
| `crons` | `crons.ts` | the jobs: a name, a schedule, a declaration, the arguments |
| `http` | `http.ts` | one `Convex.HttpModule` class: a Layer of routes for the `HttpRouter` of Effect |
| `modules` | each file of functions, such as `messages.ts` | one `Convex.Module` class for each file, under the name of the file |

You cannot write two schemas or two `http` files: a prop exists one time. You cannot give two modules one name: a key exists one time.

A key of `modules` is the name of the Convex module. The paths of the class start with it: `messages:add` is in the class under `messages`. The types refuse a class under another name. A name with a folder is a key in quotes, such as `"stats/channels"`.

## State of this sample

- **It deploys to the local backend, and all calls of `client.ts` answer.** `messages` runs in the default runtime of Convex. `digest` runs in Node.js.
- **The schema and the jobs are data.** Alchemy reads the tables and the jobs in the deploy process. It writes the two modules from them. No file of the app is bundled for the schema or for the jobs.
- **Each module of functions gets only the code of its own file.**
- **The cron job runs.** Convex runs `tick` at deploy, then each minute. It adds a message to the channel `cron`.
- **The HTTP routes answer.** A route handler runs as a Convex HTTP action. It calls the declared functions with `Convex.run`.
- **You cannot install this folder from a package.** The code is on a local experiment branch of Alchemy. `package.json` names `workspace:*`.

## Run it

The backend serves HTTP actions on its site port, 3211. The file in the repository root opens only port 3210. So start the backend with the extra file of this sample. Run this in the repository root:

```sh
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
  alchemy.run.ts            you write this: the stack, with `schema`, `crons`, `http` and `modules`
  client.ts                 you write this
  src/
    messages.ts             you write this: the table and two declarations
    messages.live.ts        you write this: the Layer and `MessagesModule`
    digest.ts               you write this: one declaration
    digest.live.ts          you write this: the Layer and `DigestModule`, with `runtime: "node"`
    http.ts                 you write this: two routes and `HttpModule`
```

A frontend imports `src/messages.ts` and `src/digest.ts`. These files hold no implementation.

## What does not work yet

- **No prop for `convex.config.ts`.** An app that uses a Convex component cannot use these props yet.
- **The data of the jobs is in the Alchemy state.** A job is its name, its schedule, the path of its function and its arguments. Do not put a secret in the arguments of a job.
- **A cron schedule is a `Duration` or a `Cron` of Effect.** A `Duration` must be a whole number of seconds. A `Cron` must be in UTC, must start at the minute, and must not limit both the day of the month and the day of the week.
- **The Layer of the routes is not built at deploy.** So a route cannot bind another Alchemy resource yet.
- **Some faults stop the deploy, not the type check.** Examples: a job for a function that no module serves, or a Node.js module with a query. The error names the fault.
