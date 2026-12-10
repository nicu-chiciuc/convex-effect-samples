# Convex and Effect: one app, six ways

[![Samples](https://github.com/nicu-chiciuc/convex-effect-samples/actions/workflows/samples.yml/badge.svg)](https://github.com/nicu-chiciuc/convex-effect-samples/actions/workflows/samples.yml)

This repository holds one small Convex app six times. Each copy uses Effect. Each copy has another way to write the functions or another way to deploy them. The app is the same in all six, so the differences come from the style only.

| Folder | Functions are written with | Deploy command |
| --- | --- | --- |
| [`1-confect`](1-confect) | Confect 11.1.0 | `confect codegen`, then `convex deploy` |
| [`2-confect-alchemy`](2-confect-alchemy) | Confect 11.1.0 | `confect codegen`, then `alchemy deploy` (Alchemy pull request 4244) |
| [`3-alchemy`](3-alchemy) | Alchemy declarations and Layers | `alchemy deploy` (Alchemy pull request 4244) |
| [`4-alchemy-pr-4224`](4-alchemy-pr-4224) | Confect 11.1.0 | `alchemy deploy` (Alchemy pull request 4224) |
| [`5-alchemy-layers`](5-alchemy-layers) | Alchemy declarations and Layers, grouped by module classes. No `convex/` folder | `alchemy deploy` (Alchemy pull request 4284, a draft on top of 4244) |
| [`6-confect-modules`](6-confect-modules) | Confect 11.1.0, one module class for each group. No codegen, no `_generated/` folder, no `convex/` folder | `alchemy deploy` (Alchemy pull request 4289, a draft on top of 4284) |

## Proof that they deploy

The workflow `.github/workflows/samples.yml` runs on each push, each pull request and once a week. For samples 1, 2, 3, 5 and 6, each on a fresh self-hosted backend in Docker, it:

1. checks the types,
2. runs `pnpm run deploy`,
3. calls the deployed functions and checks each answer (`scripts/check-call.ts`),
4. deploys again and checks that Alchemy plans no changes,
5. checks that the deploy left the committed generated files as they are.

It needs no account, no token and no secret. The weekly run shows when a preview package of a pull request stops working.

## The app

- Table `messages` with the fields `channel` and `body`, and the index `by_channel`.
- Mutation `messages:add({ channel, body })`. It returns the id of the new document.
- Query `messages:list({ channel })`. It returns the messages of the channel.
- Action `digest:sha256({ channel })`. It calls the query and returns the SHA-256 hash of the message bodies. It imports `node:crypto`, so it must run in the Node.js runtime of Convex.
- Script `client.ts`. It adds one message, lists the channel and calls the action.

## Requirements

- Node.js 24 or later
- pnpm 11
- Docker with Docker Compose

You need no Convex account, no login and no token. The backend is a self-hosted Convex backend in Docker on your machine.

## Run samples 1, 2 and 3

```sh
pnpm install
pnpm backend:up
```

`pnpm backend:up` starts the backend at `http://127.0.0.1:3210`. It asks the container for an admin key and writes the file `.env.local`. Git ignores this file. The script does not print the key.

`.env.local` holds three variables:

- `CONVEX_SELF_HOSTED_URL`: the address of the backend.
- `CONVEX_SELF_HOSTED_ADMIN_KEY`: the admin key.
- `BACKEND_DATA_REVISION`: the id of the container. The Alchemy stacks read it.

Then, in the folder of a sample:

```sh
pnpm run deploy
pnpm call
```

Use `pnpm run deploy`. The short form `pnpm deploy` is another pnpm command.

Expected output of `pnpm call` on an empty backend:

```
messages:add -> j578xq28wqebrz8qm4xeg498kx8ksjm8
messages:list -> [ 'hello' ]
digest:sha256 -> 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824
```

The id changes on each run.

To stop the backend and delete its data:

```sh
pnpm backend:down
```

All samples use the same backend and the same function names. A deploy of one sample replaces the functions of the sample before it. The data stays. Run `pnpm backend:down` and `pnpm backend:up` between two samples to start with an empty backend.

Sample 4 is not a part of the pnpm workspace. No package of pull request 4224 exists. Its README says what it needs.

Sample 5 installs the preview packages of Alchemy pull request 4284. Its HTTP routes need one more port; its README says how to start the backend.

Sample 6 installs the preview packages of Alchemy pull request 4289. It needs one more port too. It runs no codegen: three short files that you write take the place of `confect/_generated/`.

Sample 5 also has a cron job and two HTTP routes. The comparison below covers samples 1 to 4.

## Comparison

| | 1 Confect + Convex CLI | 2 Confect + Alchemy (4244) | 3 Alchemy declarations (4244) | 4 Confect + Alchemy (4224) |
| --- | --- | --- | --- | --- |
| Files you write | 1 table file, 2 `*.spec.ts`, 2 `*.impl.ts` in `confect/` (87 lines) | The same as 1, and `alchemy.run.ts` | 2 declaration files and 2 Layer files in `src/`, 3 files in `convex/` (80 lines), and `alchemy.run.ts` | The same as 2 |
| Generated files | `confect/_generated/` (13 files) and 3 files in `convex/` (693 lines) by `confect codegen`. `convex/_generated/` (5 files) by `convex deploy` | `confect/_generated/` and 3 files in `convex/` by `confect codegen`. No `convex/_generated/` | None | The same files as 1. `alchemy deploy` starts `confect codegen`. The `convex deploy` child writes `convex/_generated/` |
| Commands for one deploy | `confect codegen`, `convex deploy` | `confect codegen`, `alchemy deploy` | `alchemy deploy` | `alchemy deploy` |
| Child processes of the deploy command | The esbuild binary. `tsc`, two times, when `typescript` is installed | The esbuild binary. No `convex` process, no `confect` process | The esbuild binary. No `convex` process | `confect codegen` and `convex deploy`. Each of them starts the esbuild binary |
| Type check at deploy | Yes, by `convex deploy` | No | No | Yes, by the `convex deploy` child, when `typescript` is installed |
| Mark for the Node.js runtime | `GroupSpec.makeNode()` and `FunctionSpec.publicNodeAction` in `digest.spec.ts`. Codegen writes `"use node";` into `convex/digest.ts` | The same as 1 | You write `"use node";` at the top of `convex/digest.ts`. The declaration does not name the runtime | The same as 1 |
| Typed references for a client | Generated `confect/_generated/refs.ts`. `HttpClient` of `@confect/js` takes a ref, encodes the arguments and decodes the result | The same as 1 | The declaration classes. They hold the path and the schemas, and no handler code. The package has no client for a plain script. See below | The same as 1. The pull request also adds the binding `ConfectClient` |
| Bindings to other resources | None. Confect has no deploy step that creates resources | `Convex.Functions` takes `env` and sets these variables on the backend. Its `functions` prop is made for Alchemy declarations. Pull request 4244 has no runtime part for bindings in Confect code | Pass the Layer as `functions` to `Convex.Functions`. Alchemy builds the Layer at deploy, creates what each binding needs and sets the variables on the deployment | Export a Layer with `ConfectRuntime` from `confect/dependencies.nodeAction.ts`. `Convex.Functions` builds the dependency Layers of the app at deploy, creates what they bind and sets the variables |
| Variables that the deploy sets | None | None | None | `ALCHEMY_STACK_NAME` and `ALCHEMY_STAGE` |
| State of the upstream work | Released on npm | Draft pull request. All checks pass. Preview packages exist | The same pull request as 2 | Draft pull request. All checks fail. No preview packages |

How the child processes were measured: each deploy ran with a Node.js preload script that logs every call to `node:child_process`. For samples 2 and 3 the source agrees: the files `Functions.ts`, `internal/push.ts` and `internal/bundle/*` of pull request 4244 start no process. The esbuild binary is started by the esbuild library, which the builder loads from the `convex` package of the app.

The rows about bindings come from the source and the test fixtures of the two pull requests. No sample here binds a resource.

### Typed references in sample 3

The typed callers of `@alchemy.run/convex` are the bindings `Convex.RunQuery`, `Convex.RunMutation` and `Convex.RunAction`. They take a `Convex.Deployment` resource and run in a host that Alchemy deploys, for example a Cloudflare Worker. A self-hosted backend has no `Convex.Deployment` resource, and a plain script is not such a host. So `3-alchemy/client.ts` uses `ConvexHttpClient` of the `convex` package. It makes each function reference from a declaration (`makeFunctionReference(AddMessage.path)` with the argument type of `AddMessage.args`) and decodes each result with the `returns` schema of the declaration. It does not need `anyApi`.

## What does not work, and what to know

- **Pull request 4224 does not install as it is.** Its `package.json` files name four files in `vendor/confect/*.tgz`. These files are not in the commit, because the `.gitignore` of the Alchemy repository ignores `*.tgz`. `pnpm install` stops with `ERR_PNPM_TARBALL_READ_LOCAL_TARBALL`. The checks of the pull request fail at the same step. Sample 4 ran after the four Confect 11.1.0 packages from npm were put at these paths.
- **Sample 2 needs `confect codegen` before each deploy.** `alchemy deploy` of pull request 4244 does not start it. When `confect/_generated/` is missing, the deploy stops with `GeneratedCodeMissing`. The error text says to run `convex codegen`. For a Confect app the right command is `confect codegen`.
- **Sample 2 has no `convex/_generated/` folder and does not need one.** The files that `confect codegen` writes do not import it.
- **Samples 2 and 3 do not check types at deploy.** Run `pnpm typecheck`.
- **Alchemy keeps the admin key in its local state as plain text.** The state is in `.alchemy/` in the folder of the sample. Git ignores it.
- **A new backend needs a new push.** `Convex.Functions` pushes only when a file, a variable or the target changes. After `pnpm backend:down` the backend is empty, but the local state still says that the functions are there. The stacks pass `BACKEND_DATA_REVISION` (the id of the container) as `backend.dataRevision`, so the push runs again for a new container.
- **The samples use preview packages of a draft pull request.** The URLs in `package.json` name commit `7479914`. They can stop working when the pull request changes or merges.
- **The Alchemy CLI sends usage telemetry and creates the folder `~/.alchemy`.** Set `DO_NOT_TRACK=1` to turn the telemetry off.

## State of Alchemy

Each `alchemy.run.ts` names `Alchemy.localState()`. The state of a stack is then a set of files in `.alchemy/state/` next to the stack file. No sample uses a remote state store, and no sample needs an Alchemy profile or a cloud credential.

## Versions of the test run

| | Version |
| --- | --- |
| Node.js | 24.22.2 |
| pnpm | 11.20.0 |
| `effect` | 4.2.1 (samples 1 to 3), 4.2.0 (sample 4, from the Alchemy checkout) |
| `convex` | 1.51.1 |
| `@confect/core`, `@confect/server`, `@confect/cli`, `@confect/js` | 11.1.0 |
| `alchemy`, `@alchemy.run/convex` | preview packages of pull request 4244, commit `7479914` |
| Alchemy pull request 4224 | commit `6015da9` |
| Convex backend image | `ghcr.io/convex/convex-backend`, digest in `docker-compose.yml` |

## Links

- Confect: https://confect.dev
- Alchemy pull request 4244: https://github.com/alchemy-run/alchemy/pull/4244
- Alchemy pull request 4224: https://github.com/alchemy-run/alchemy/pull/4224
- Self-hosted Convex: https://docs.convex.dev/self-hosting
