import type { StoreRequestBody, StoreResponse } from "./store-protocol.js";
import type { Store } from "./store.js";
import { createId } from "../utils/index.js";

export class RemoteStore<V> implements Store<V> {
  private readonly pending = new Map<string, (result: unknown) => void>();

  constructor() {
    process.on("message", ({ requestId, result }: StoreResponse) => {
      const resolve = this.pending.get(requestId);
      if (resolve) {
        this.pending.delete(requestId);
        resolve(result);
      }
    });
  }

  private request(body: StoreRequestBody): Promise<unknown> {
    return new Promise((resolve) => {
      const requestId = createId();
      this.pending.set(requestId, resolve);
      process.send!({ requestId, ...body });
    });
  }

  async getAll(): Promise<V[]> {
    return (await this.request({ action: "getAll" })) as V[];
  }

  async get(key: string): Promise<V | undefined> {
    return (await this.request({ action: "get", key })) as V | undefined;
  }

  async set(key: string, value: V): Promise<void> {
    await this.request({ action: "set", key, value });
  }

  async has(key: string): Promise<boolean> {
    return (await this.request({ action: "has", key })) as boolean;
  }

  async delete(key: string): Promise<boolean> {
    return (await this.request({ action: "delete", key })) as boolean;
  }
}
