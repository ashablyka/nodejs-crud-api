import test from "node:test";
import assert from "node:assert/strict";

import { buildTestApp } from "./helpers/build-test-app.js";

const validProduct = {
  name: "Laptop",
  description: "A powerful laptop",
  price: 999.99,
  category: "Electronics",
  inStock: true,
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

test("CRUD operations and product validation", async (t) => {
  const app = buildTestApp(t);

  let productId: string;

  await t.test("GET /api/products returns empty array", async () => {
    const res = await app.inject({ method: "GET", url: "/api/products" });

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.json(), []);
  });

  await t.test("POST /api/products creates a new product (201)", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/products",
      payload: validProduct,
    });

    assert.equal(res.statusCode, 201);

    const body = res.json();
    assert.match(body.id, UUID_REGEX);
    assert.equal(body.name, validProduct.name);
    assert.equal(body.description, validProduct.description);
    assert.equal(body.price, validProduct.price);
    assert.equal(body.category, validProduct.category);
    assert.equal(body.inStock, validProduct.inStock);

    productId = body.id;
  });

  await t.test(
    "POST /api/products with missing fields returns 400",
    async () => {
      const res = await app.inject({
        method: "POST",
        url: "/api/products",
        payload: { name: "Laptop" },
      });

      assert.equal(res.statusCode, 400);
    },
  );

  await t.test(
    "POST /api/products with negative price returns 400",
    async () => {
      const res = await app.inject({
        method: "POST",
        url: "/api/products",
        payload: { ...validProduct, price: -10 },
      });

      assert.equal(res.statusCode, 400);
    },
  );

  await t.test("GET /api/products/:id returns the product (200)", async () => {
    const res = await app.inject({
      method: "GET",
      url: `/api/products/${productId}`,
    });

    assert.equal(res.statusCode, 200);

    const body = res.json();
    assert.equal(body.id, productId);
    assert.equal(body.name, validProduct.name);
  });

  await t.test(
    "GET /api/products/:id with invalid UUID returns 400",
    async () => {
      const res = await app.inject({
        method: "GET",
        url: "/api/products/not-a-uuid",
      });

      assert.equal(res.statusCode, 400);
    },
  );

  await t.test(
    "GET /api/products/:id with non-existent UUID returns 404",
    async () => {
      const res = await app.inject({
        method: "GET",
        url: "/api/products/00000000-0000-0000-0000-000000000000",
      });

      assert.equal(res.statusCode, 404);
      assert.deepEqual(res.json(), { message: "Product not found" });
    },
  );

  await t.test("PUT /api/products/:id updates the product (200)", async () => {
    const updated = {
      name: "Gaming Laptop",
      description: "An even more powerful laptop",
      price: 1499.99,
      category: "Electronics",
      inStock: false,
    };

    const res = await app.inject({
      method: "PUT",
      url: `/api/products/${productId}`,
      payload: updated,
    });

    assert.equal(res.statusCode, 200);

    const body = res.json();
    assert.equal(body.id, productId);
    assert.equal(body.name, updated.name);
    assert.equal(body.description, updated.description);
    assert.equal(body.price, updated.price);
    assert.equal(body.inStock, updated.inStock);
  });

  await t.test(
    "DELETE /api/products/:id deletes the product (204)",
    async () => {
      const res = await app.inject({
        method: "DELETE",
        url: `/api/products/${productId}`,
      });

      assert.equal(res.statusCode, 204);
    },
  );

  await t.test("GET /api/products/:id returns 404 after deletion", async () => {
    const res = await app.inject({
      method: "GET",
      url: `/api/products/${productId}`,
    });

    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.json(), { message: "Product not found" });
  });
});

test("Non-existing endpoints and server errors", async (t) => {
  const app = buildTestApp(t);

  app.get("/api/error", async () => {
    throw new Error("Unexpected failure");
  });

  await t.test("Request to non-existing endpoint returns 404", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/some-non/existing/resource",
    });

    assert.equal(res.statusCode, 404);
    const body = res.json();
    assert.equal(typeof body.message, "string");
    assert.ok(body.message.length > 0);
  });

  await t.test("Internal server error returns 500", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/error",
    });

    assert.equal(res.statusCode, 500);
    const body = res.json();
    assert.equal(typeof body.message, "string");
    assert.ok(body.message.length > 0);
  });
});
