# Sample 6: Confect on the props of `Convex.Functions` (experiment)

The Confect source is the same as in samples 1 and 2, with one cron job and one HTTP route more. There is no `convex/` folder. The stack gives each part of the Confect app to one prop of `Convex.Functions`, and one push takes the whole app.

Sample 5 writes the functions with Alchemy declarations and Layers. This sample keeps Confect for that. Only the deploy is from Alchemy.

## How the parts map

| Part of the Confect app | Prop | What the stack gives |
| --- | --- | --- |
| `confect/tables/*.ts` | `schema` | the default export of `confect/_generated/convexSchema.ts`: the schema of Convex, as a value |
| a group: `<name>.spec.ts` and `<name>.impl.ts` | one entry of `modules` | the file `confect/_generated/registeredFunctions/<name>.ts`, with `Convex.moduleFile` |
| `confect/crons.ts` | `crons` | `crons.convexCronJobs`: the list of jobs of Convex, as a value |
| `confect/http.ts` | `http` | the file, with `Convex.moduleFile` |

There are two ways in. The rule is what the thing is.

- Code comes by file. `Convex.moduleFile` names a file that already holds what Convex reads from a module. Alchemy bundles that file. It does not run it at deploy.
- Data comes by value. The schema and the jobs are data. The stack imports them, and Alchemy writes the two modules from them. No file is bundled for them.

## A group

Confect's codegen builds the Convex functions of a group from its spec and its Layer. It holds them in one object, which is the default export of `confect/_generated/registeredFunctions/<name>.ts`. A Convex module must name each export in its text. So each entry of `modules` gives the names:

```ts
Convex.moduleFile(module.registeredFunctions, {
  runtime: module.runtime === "Node" ? "node" : "default",
  record: "default",
  functions: module.functionNames,
});
```

The module that Alchemy makes for `messages` holds the same lines as the file `convex/messages.ts` that Confect writes:

```ts
import functions from "<path>/confect/_generated/registeredFunctions/messages.ts";

export const add = functions.add;
export const list = functions.list;
```

The module for `digest` starts with `"use node";`, because its spec uses `GroupSpec.makeNode()`.

`Convex.moduleFile` is not special to Confect. A hand-written file of Convex functions needs no option: `Convex.moduleFile(import.meta.resolve("./src/messages.ts"))`. Each named export of the file is then a function.

## Confect's codegen inside the deploy

The package `@confect/cli` exports only its command. This sample patches it with pnpm (`patches/@confect__cli@11.1.0.patch` in the repository root) to export one function more, `generate` from `@confect/cli/api`:

- It runs the same steps as `confect codegen`, without the steps that write `convex/`. It writes `confect/_generated/` only.
- It returns the modules of the app, from the snapshot that the codegen makes anyway: the name, the runtime, the function names and the file of each group. It also returns the paths of `convexSchema.ts`, `http.ts`, `crons.ts` and `auth.ts`.

The patch adds 2 files, one step to `dist/confect/codegen.mjs` and one entry to `exports`. It changes no line that `confect codegen` runs, so samples 1 and 2 work as before.

## The stack

```ts
const app = yield* Confect.generate({ projectRoot }).pipe(Effect.orDie);

const functions = yield* Convex.Functions("Functions", {
  backend: { url, adminKey, dataRevision },
  schema: (yield* load(app.convexSchema)).default,
  modules: Object.fromEntries(app.modules.map((module) => [module.name, Convex.moduleFile(...)])),
  crons: (yield* load(app.crons)).default.convexCronJobs,
  http: Convex.moduleFile(app.http),
});
```

`load` is `import()` of a file. The stack loads the schema and the jobs after the codegen has written them in the same deploy. The stack lists no group by hand: a new `*.spec.ts` becomes a module at the next deploy.

`alchemy deploy` is the only command. No `convex/` folder exists at any time, and no `confect` process runs.

The test run deleted `confect/_generated/` before the deploy. The deploy wrote the 13 files again, and they were the same, byte for byte, as the files that `confect codegen` writes.

## Files

```
6-confect-props/
  package.json                          you write this
  tsconfig.json                         you write this
  alchemy.run.ts                        you write this: runs the codegen, then the stack with one prop for each part
  client.ts                             you write this
  confect/
    tables/messages.ts                  you write this
    messages.spec.ts                    you write this
    messages.impl.ts                    you write this
    digest.spec.ts                      you write this
    digest.impl.ts                      you write this
    crons.ts                            you write this
    http.ts                             you write this
    _generated/                         written by `alchemy deploy`, through the patched codegen. In git, so that `pnpm typecheck` works before a deploy
  .alchemy/                             written by `alchemy deploy`: local state, logs and a copy of the pushed code. Not in git
```

Alchemy makes six modules for the push: `messages`, `digest`, `http`, `crons`, `schema` and `convex.config`. They exist in memory only. `.alchemy/convex/Functions/rolldown/` holds a copy of the bundles, to look at.

`pnpm codegen` still runs the command of Confect, for a change to `confect/` without a deploy. The command wants a `convex/` folder, so the script makes the folder and removes it again.

## Run

In the repository root:

```sh
pnpm install
COMPOSE_FILE=docker-compose.yml:6-confect-props/docker-compose.http.yml pnpm backend:up
```

The second file opens the port 3211, where the backend serves HTTP actions.

In this folder:

```sh
pnpm run deploy
pnpm call
```

Output of `pnpm run deploy` in the test run, without its empty log lines and with the folder shortened:

```
INFO: Deploy · dev
INFO: Importing stack module
INFO: Resolving stack services
+ .../confect/_generated/
+ .../confect/_generated/tableNames.ts
+ .../confect/_generated/id.ts
+ .../confect/_generated/tables/messages.ts
+ .../confect/_generated/schema.ts
+ .../confect/_generated/spec.ts
+ .../confect/_generated/refs.ts
+ .../confect/_generated/docs.ts
+ .../confect/_generated/convexSchema.ts
+ .../confect/_generated/services.ts
+ .../confect/_generated/components.ts
+ .../confect/_generated/server.ts
+ .../confect/_generated/registeredFunctions/digest.ts
+ .../confect/_generated/registeredFunctions/messages.ts
INFO: Loading stack state
INFO: Computing plan
INFO: Plan ready (358ms)
INFO: Plan: 1 to create
INFO: [Functions] create
INFO: [Functions] creating
INFO: [Functions] Setting 2 environment variables...
INFO: [Functions] Pushing functions...
INFO: [Functions] created (994ms)
INFO: Done: 1 succeeded (998ms)
{ url: 'http://127.0.0.1:3210' }
```

The `+` lines are the patched codegen. When the files are already there and the same, it prints none.

The two variables are `ALCHEMY_STACK_NAME` and `ALCHEMY_STAGE`. Alchemy sets them for every app that it gets by props.

Output of `pnpm call`:

```
messages:add -> j57bdwg84kj9vnbqxvgtn4pv0x8ksyqe
messages:list -> [ 'hello' ]
digest:sha256 -> 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824
cron job tick -> 1 messages in the channel cron
GET /channels/general/messages -> 200 [ 'hello' ]
```

The first three lines are the calls of samples 1 and 2, with the same hash.

A second `pnpm run deploy` ends with `Plan: no changes`.

## What does not map yet

- `convex/convex.config.ts`. A Confect app with components writes this file by hand, and the codegen reads it to make `confect/_generated/components.ts`. The prop `components` takes the same list, but the codegen still reads the file. This sample has no component.
- `confect/auth.ts`. The prop `auth` takes the providers as data, not as a file. This sample has no auth config, and its stack stops when the file is there.
- `experimental_reuseContext` of a group. Confect writes it as one more export of the module. `Convex.moduleFile` has no option for it, so the stack stops when a group sets it.
- A Layer of Confect is not built at deploy. So Alchemy sets no variable for what a Layer reads. Pass such a variable in `env`.
- A group in a folder, such as `confect/notes/random.spec.ts`, is the key `"notes/random"` in `modules`. This sample does not show it.

## Limits

- Nothing checks the types at deploy. Run `pnpm typecheck`.
- The patch is local to this repository. Confect does not export `generate`.
- `.alchemy/state/` holds the admin key as plain text.
- `pnpm run destroy` removes the resource from the state. The functions stay on the backend. `pnpm backend:down` in the repository root deletes the backend with all data.
- The Alchemy code is a draft pull request. `package.json` installs the preview packages of [Alchemy pull request 4289](https://github.com/alchemy-run/alchemy/pull/4289), commit `2819955`, which sits on top of pull requests 4284 and 4244. The URLs can stop working when the pull request changes or closes.
