import dotenv from "dotenv";
import path from "node:path";

// Load backend/.env reliably regardless of the current working directory
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import { createApp } from "./app";

const port = Number(process.env.PORT ?? 4000);
const host = "0.0.0.0";

const app = createApp();

app.listen(port, host, () => {
  // Never log secrets, user text, or tokens
  console.info(`BriefReady API listening on http://${host}:${port}`);
});
