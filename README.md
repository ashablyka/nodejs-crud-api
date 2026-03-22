# nodejs-crud-api

Simple CRUD API for a Product Catalog built with **Fastify**, **TypeScript**, and **Zod**. Supports horizontal scaling via Node.js Cluster API with a round-robin load balancer.

## Prerequisites

- Node.js **24.10.0** or higher
- npm **10.9.2** or higher

## Installation

```bash
git clone https://github.com/ashablyka/nodejs-crud-api.git
cd nodejs-crud-api
npm install
```

Create a `.env` file from the `.env.example`

## Running the Application

### Development mode

Runs the app with auto-restart on file changes (using `tsx watch`):

```bash
npm run start:dev
```

### Production mode

Builds the TypeScript source and runs the compiled output:

```bash
npm run start:prod
```

### Multi-instance mode (load balancer)

Starts multiple worker instances with a round-robin load balancer:

```bash
npm run start:multi
```

- Load balancer listens on `PORT` (e.g. `http://localhost:3000/api`)
- Workers listen on `PORT+1`, `PORT+2`, ... `PORT+N` where N = available parallelism − 1
- State is shared across all workers via IPC

## Running Tests

```bash
npm test
```

## Swagger (API Documentation)

Once the application is running, interactive API documentation is available at:

- **Swagger UI:** `http://localhost:<PORT>/docs`
- **OpenAPI JSON:** `http://localhost:<PORT>/docs/json`

> Replace `<PORT>` with the value of `PORT` from your `.env` file.

## API Reference

### Get all products

```
GET /api/products
```

Response: `200` — array of products

### Get product by ID

```
GET /api/products/{productId}
```

| Status | Description                    |
| ------ | ------------------------------ |
| 200    | Product found                  |
| 400    | Invalid `productId` (not UUID) |
| 404    | Product not found              |

### Create a product

```
POST /api/products
```

Request body:

```json
{
  "name": "Laptop",
  "description": "A powerful laptop",
  "price": 999.99,
  "category": "electronics",
  "inStock": true
}
```

| Field         | Type      | Required | Constraints |
| ------------- | --------- | -------- | ----------- |
| `name`        | `string`  | yes      | non-empty   |
| `description` | `string`  | yes      | non-empty   |
| `price`       | `number`  | yes      | must be > 0 |
| `category`    | `string`  | yes      | non-empty   |
| `inStock`     | `boolean` | yes      |             |

| Status | Description                         |
| ------ | ----------------------------------- |
| 201    | Product created                     |
| 400    | Missing/invalid fields or price ≤ 0 |

### Update a product

```
PUT /api/products/{productId}
```

Request body:

```json
{
  "name": "Laptop",
  "description": "A powerful laptop",
  "price": 999.99,
  "category": "electronics",
  "inStock": true
}
```

| Status | Description                 |
| ------ | --------------------------- |
| 200    | Product updated             |
| 400    | Invalid `productId` or body |
| 404    | Product not found           |

### Delete a product

```
DELETE /api/products/{productId}
```

| Status | Description                    |
| ------ | ------------------------------ |
| 204    | Product deleted                |
| 400    | Invalid `productId` (not UUID) |
| 404    | Product not found              |
