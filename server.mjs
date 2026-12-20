// Node entry for hosts that run a .js file (Hostinger). Loads TypeScript through tsx, then starts server.ts.
import { register } from "tsx/esm/api";
register();
await import("./server.ts");
