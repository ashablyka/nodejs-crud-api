import type { StoreRequest } from "../shared/store/store-protocol.js";

export const handleStore = (
  store: Map<string, unknown>,
  msg: StoreRequest,
): unknown => {
  if (msg.action === "getAll") return [...store.values()];
  if (msg.action === "get") return store.get(msg.key) ?? null;
  if (msg.action === "set") return store.set(msg.key, msg.value);
  if (msg.action === "has") return store.has(msg.key);
  if (msg.action === "delete") return store.delete(msg.key);
};
