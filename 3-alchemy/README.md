# Sample 3: Alchemy declarations and Layers

The functions are written with the declarations of `@alchemy.run/convex`. A declaration is a class that holds the path, the arguments and the result of one function. A Layer holds the handler. `alchemy deploy` with the preview packages of Alchemy pull request 4244 bundles the `convex/` folder in its own process and sends it to the backend. No codegen runs and no `convex` command runs.

## Files

```
3-alchemy/
  package.json                          you write this
  tsconfig.json                         you write this
  alchemy.run.ts                        you write this: the stack with Convex.Functions
  client.ts                             you write this
  src/
    messages.ts                         you write this: the table, and the declarations AddMessage and ListMessages
    messages.live.ts                    you write this: the Layers with the handlers of add and list
    digest.ts                           you write this: the declaration Sha256
    digest.live.ts                      you write this: the Layer with the handler, uses node:crypto
  convex/
    schema.ts                           you write this: Convex.schema(Messages)
    messages.ts                         you write this: one Convex.serve(...) line for each function
    digest.ts                           you write this: "use node"; and one Convex.serve(...) line
  .alchemy/                             written by `alchemy deploy`: local state and logs, not in git
```

No file is generated. You write 80 lines in the seven files of `src/` and `convex/`.

The path of a declaration must match the file and the export in `convex/`. `messages:add` is the export `add` of `convex/messages.ts`. You keep the two in line by hand.

## The Node.js runtime

You write `"use node";` as the first line of `convex/digest.ts`. This is the plain Convex rule. The declaration `Convex.Action` does not name the runtime. The handler in `src/digest.live.ts` imports `node:crypto`, so only a file with `"use node";` may import this Layer.

## The client

`@alchemy.run/convex` has typed callers: the bindings `Convex.RunQuery`, `Convex.RunMutation` and `Convex.RunAction`. They take a `Convex.Deployment` resource and run in a host that Alchemy deploys, for example a Cloudflare Worker. This sample has a self-hosted backend and a plain script, so it cannot use them.

`client.ts` uses `ConvexHttpClient` of the `convex` package and takes the types from the declarations:

- `makeFunctionReference<"mutation", typeof AddMessage.args.Encoded>(AddMessage.path)` makes the reference. A wrong argument name is a type error.
- `Schema.decodeUnknownSync(AddMessage.returns)` decodes the result.

It does not need `anyApi`. The declarations hold no handler code, so the script does not load the Layers.

## Run

In the repository root:

```sh
pnpm install
pnpm backend:up
```

In this folder:

```sh
pnpm run deploy
```

This runs `alchemy deploy --stage dev --env-file ../.env.local --yes`. Output of the test run, without its empty log lines:

```
[14:58:51.572] INFO: Deploy · dev
[14:58:51.576] INFO: Importing stack module
[14:58:51.647] INFO: Resolving stack services
[14:58:51.653] INFO: Loading stack state
[14:58:51.654] INFO: Computing plan
[14:58:51.656] INFO: Plan ready (84ms)
[14:58:51.656] INFO: Plan: 1 to create
[14:58:51.656] INFO: [Functions] create
[14:58:51.664] INFO: [Functions] creating
[14:58:51.674] INFO: [Functions] Pushing functions...
[14:58:52.135] INFO: [Functions] created (471ms)
[14:58:52.137] INFO: Done: 1 succeeded (481ms)
{ url: 'http://127.0.0.1:3210' }
```

```sh
pnpm call
```

```
messages:add -> j570vqbmem8s203b03vds9p7yd8krzh9
messages:list -> [ 'hello' ]
digest:sha256 -> 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824
```

After the deploy, the state is in this folder:

```
.alchemy/state/AlchemySample/dev/Functions.json
.alchemy/state/AlchemySample/dev/__stack_output__.json
```

## What runs at deploy

`alchemy deploy` starts one child process: the esbuild binary. The esbuild library starts it. The library comes from the `convex` package of this folder, so `convex` stays a dependency. No `convex` process runs. Nothing checks the types at deploy. Run `pnpm typecheck`.

## Limits

- The package has no typed client for a plain script. See "The client".
- `.alchemy/state/` holds the admin key as plain text.
- `pnpm run destroy` removes the resource from the state. The functions stay on the backend: the resource deletes only the variables that it set, and it set none here.
- The packages `alchemy` and `@alchemy.run/convex` come from URLs of a draft pull request. pnpm needs `blockExoticSubdeps: false` for them. The file `pnpm-workspace.yaml` in the repository root sets it.
- Alchemy pull request 4224 removes these declarations. If it merges in that form, this style ends.
