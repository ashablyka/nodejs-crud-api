import type { Store } from "./store.js";

export class LocalStore<V> implements Store<V> {
  private readonly map = new Map<string, V>();

  async getAll(): Promise<V[]> {
    return [...this.map.values()];
  }

  async get(key: string): Promise<V | undefined> {
    return this.map.get(key);
  }

  async set(key: string, value: V): Promise<void> {
    this.map.set(key, value);
  }

  async has(key: string): Promise<boolean> {
    return this.map.has(key);
  }

  async delete(key: string): Promise<boolean> {
    return this.map.delete(key);
  }
}
