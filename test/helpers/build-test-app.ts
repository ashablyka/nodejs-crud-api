import type { TestContext } from "node:test";

import { buildApp } from "../../src/app.js";
import { LocalStore } from "../../src/shared/store/local-store.js";

export const buildTestApp = (t: TestContext) => {
  const app = buildApp({ logger: false, store: new LocalStore() });

  t.after(async () => {
    await app.close();
  });

  return app;
};
