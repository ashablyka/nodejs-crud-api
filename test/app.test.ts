import test from "node:test";
import assert from "node:assert/strict";

import { buildTestApp } from "./helpers/build-test-app.js";

test("GET /api/products returns status 200", async (t) => {
  const app = buildTestApp(t);
  const response = await app.inject({ method: "GET", url: "/api/products" });

  assert.equal(response.statusCode, 200);
});
