import type { TestContext } from "node:test";

import { buildApp } from "../../src/app.js";

export const buildTestApp = (t: TestContext) => {
  const app = buildApp({ logger: false });

  t.after(async () => {
    await app.close();
  });

  return app;
};
