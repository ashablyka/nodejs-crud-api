import test from "node:test";
import assert from "node:assert/strict";
import { fork, type ChildProcess } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clusterEntry = path.resolve(__dirname, "../src/cluster/index.ts");

const PORT = 9400;

const validProduct = {
  name: "Laptop",
  description: "A powerful laptop",
  price: 999.99,
  category: "Electronics",
  inStock: true,
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const startCluster = () =>
  fork(clusterEntry, {
    execArgv: ["--import", "tsx"],
    silent: true,
    env: {
      ...process.env,
      PORT: String(PORT),
      NODE_ENV: "test",
    },
  });

const stopCluster = async (child: ChildProcess) => {
  if (child.killed) return;

  child.kill("SIGTERM");
  await delay(100);

  if (!child.killed) {
    child.kill("SIGKILL");
  }
};

const isServerReady = async (): Promise<boolean> => {
  try {
    const response = await fetch(`http://127.0.0.1:${PORT}/api/products`);
    return response.ok;
  } catch {
    return false;
  }
};

const waitUntilServerIsReady = async () => {
  for (let i = 0; i < 30; i++) {
    if (await isServerReady()) {
      return;
    }

    await delay(200);
  }

  throw new Error("Server did not start in time");
};

const request = async (pathname: string, options?: RequestInit) => {
  const headers: Record<string, string> = options?.body
    ? { "Content-Type": "application/json" }
    : {};

  const response = await fetch(`http://127.0.0.1:${PORT}/api${pathname}`, {
    ...options,
    headers: {
      ...headers,
      ...(options?.headers ?? {}),
    },
  });

  const text = await response.text();
  const body = text ? JSON.parse(text) : null;

  return { status: response.status, body };
};

test("cluster keeps shared state through load balancer", async (t) => {
  const child = startCluster();

  t.after(async () => {
    await stopCluster(child);
  });

  await waitUntilServerIsReady();

  const createResponse = await request("/products", {
    method: "POST",
    body: JSON.stringify(validProduct),
  });

  assert.equal(createResponse.status, 201);
  assert.ok(createResponse.body.id);

  const productId = createResponse.body.id;

  const getResponse = await request(`/products/${productId}`);
  assert.equal(getResponse.status, 200);
  assert.equal(getResponse.body.id, productId);

  const deleteResponse = await request(`/products/${productId}`, {
    method: "DELETE",
  });
  assert.equal(deleteResponse.status, 204);

  const finalGetResponse = await request(`/products/${productId}`);
  assert.equal(finalGetResponse.status, 404);
});
