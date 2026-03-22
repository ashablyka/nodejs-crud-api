import { createId } from "../../shared/utils/index.js";
import type { Store } from "../../shared/store/store.js";
import type { Product, CreateProductDto } from "./products.types.js";

export class ProductsRepository {
  constructor(private readonly store: Store<Product>) {}

  async findAll(): Promise<Product[]> {
    return this.store.getAll();
  }

  async findById(id: string): Promise<Product | null> {
    return (await this.store.get(id)) ?? null;
  }

  async create(data: CreateProductDto): Promise<Product> {
    const product = { id: createId(), ...data };
    await this.store.set(product.id, product);

    return product;
  }

  async replace(id: string, product: Product): Promise<Product | null> {
    if (!(await this.store.has(id))) return null;

    await this.store.set(id, product);

    return product;
  }

  async delete(id: string): Promise<boolean> {
    return this.store.delete(id);
  }
}
