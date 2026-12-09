import * as Convex from "@alchemy.run/convex/Server";
import type { ComponentApi } from "@convex-dev/rate-limiter/_generated/component.js";

// A component from npm. Its code and the type of its functions are in the
// package. "rateLimiter" is the name that the app mounts it under.
export const RateLimiter = Convex.Component<ComponentApi>()("rateLimiter", {
  from: "@convex-dev/rate-limiter/convex.config",
});
