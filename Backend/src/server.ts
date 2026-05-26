import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { verifyDbConnection } from "./db/index.js";
import { ensureSeedUser } from "./services/seed.service.js";

async function start() {
  await verifyDbConnection();
  await ensureSeedUser();

  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`Backend listening on http://localhost:${env.PORT}`);
  });
}

void start();
