"use node";

import * as Convex from "@alchemy.run/convex/Server";
import { DigestLive } from "../src/digest.live.ts";
import { Sha256 } from "../src/digest.ts";

export const sha256 = Convex.serve(Sha256, DigestLive);
