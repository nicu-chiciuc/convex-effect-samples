# Sample 5: functions from Layers, with no `convex/` folder (experiment)

This sample is sample 3 without the `convex/` folder. Each file of a `convex/` folder is a class here. The stack passes the classes to one `Convex.Functions`, and one push takes them all.

## The classes

| Class | File in a `convex/` folder | What you give it |
| --- | --- | --- |
| `Convex.Module` | a file of functions, such as `messages.ts` | a name, the declarations, a Layer, and the runtime |
| `Convex.SchemaModule` | `schema.ts` | the tables |
| `Convex.CronsModule` | `crons.ts` | the jobs: a name, a schedule, a declaration, the arguments |
| `Convex.HttpModule` | `http.ts` | a Layer of routes for the `HttpRouter` of Effect |

A push takes many `Convex.Module` classes. It takes one class of each other kind. A second one stops the deploy with an error.

## State of this sample

- **It deploys to the local backend, and all calls of `client.ts` answer.** `messages` runs in the default runtime of Convex. `digest` runs in Node.js.
- **Each module gets only the code of its own file.** The schema is in `src/messages.ts`, which has no handler. So the schema bundle holds only the tables.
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
  alchemy.run.ts            you write this: the stack, with the five classes in `modules`
  client.ts                 you write this
  src/
    messages.ts             you write this: the table, two declarations, and `SchemaModule`
    messages.live.ts        you write this: the Layer and `MessagesModule`
    digest.ts               you write this: one declaration
    digest.live.ts          you write this: the Layer and `DigestModule`, with `runtime: "node"`
    crons.ts                you write this: `CronsModule`, with one job
    http.ts                 you write this: two routes and `HttpModule`
```

A frontend imports `src/messages.ts` and `src/digest.ts`. These files hold no implementation.

## What does not work yet

- **No `convex.config.ts` class.** An app that uses a Convex component cannot use `modules` yet.
- **A cron schedule is a `Duration` or a `Cron` of Effect.** A `Duration` must be a whole number of seconds. A `Cron` must be in UTC, must start at the minute, and must not limit both the day of the month and the day of the week.
- **The Layer of the routes is not built at deploy.** So a route cannot bind another Alchemy resource yet.
