// A key pair for the tokens of this sample. A real app gets its tokens from
// an identity provider, and holds no private key.
import { createSign, generateKeyPairSync, type JsonWebKey } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

/** The issuer and the audience of the tokens. `alchemy.run.ts` names both in `auth`. */
export const ISSUER = "https://sample-5.example.com";
export const APPLICATION_ID = "sample-5";

const KEY_ID = "sample-5";
// Git ignores this file. The deploy and the client read the same pair from it.
const FILE = new URL("./.env.keys.json", import.meta.url);

interface Keys {
  readonly publicKey: JsonWebKey;
  readonly privateKey: JsonWebKey;
}

const keys = (): Keys => {
  if (existsSync(FILE)) return JSON.parse(readFileSync(FILE, "utf8"));
  const pair = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const made: Keys = {
    publicKey: pair.publicKey.export({ format: "jwk" }),
    privateKey: pair.privateKey.export({ format: "jwk" }),
  };
  writeFileSync(FILE, JSON.stringify(made), { mode: 0o600 });
  return made;
};

/** The public key as a JWKS in a `data:` URI. Convex takes it in place of an address. */
export const jwks = () => {
  const set = { keys: [{ ...keys().publicKey, alg: "RS256", use: "sig", kid: KEY_ID }] };
  return `data:text/plain;charset=utf-8;base64,${Buffer.from(JSON.stringify(set)).toString("base64")}`;
};

/** A token for `subject`, signed with the private key. It works for ten minutes. */
export const sign = (subject: string) => {
  const part = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const claims = { iss: ISSUER, aud: APPLICATION_ID, sub: subject, iat: now, exp: now + 600 };
  const head = `${part({ alg: "RS256", typ: "JWT", kid: KEY_ID })}.${part(claims)}`;
  const signature = createSign("RSA-SHA256")
    .update(head)
    .sign({ key: keys().privateKey, format: "jwk" });
  return `${head}.${signature.toString("base64url")}`;
};
