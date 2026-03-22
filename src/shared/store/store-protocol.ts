export type StoreRequestBody =
  | { action: "getAll" }
  | { action: "get"; key: string }
  | { action: "set"; key: string; value: unknown }
  | { action: "has"; key: string }
  | { action: "delete"; key: string };

export type StoreRequest = { requestId: string } & StoreRequestBody;

export interface StoreResponse {
  requestId: string;
  result: unknown;
}
