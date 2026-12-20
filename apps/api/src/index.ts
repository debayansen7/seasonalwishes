import "./env.js";
// Standalone API for local development (npm run dev). Production runs server.ts at the repo root.
import { config } from "./config.js";
import { createApp } from "./app.js";

createApp().listen(config.port, () => console.log(`API on http://localhost:${config.port}`));
