import { createId } from "../../shared/utils/index.js";
import type { Product, CreateProductDto } from "./products.types.js";

export class ProductsRepository {
  constructor(private readonly productsStore: Map<string, Product>) {}

  async findAll(): Promise<Product[]> {
    return [...this.productsStore.values()];
  }

  async findById(id: string): Promise<Product | null> {
    return this.productsStore.get(id) ?? null;
  }

  async create(data: CreateProductDto): Promise<Product> {
    const product = { id: createId(), ...data };
    this.productsStore.set(product.id, product);

    return product;
  }

  async replace(id: string, product: Product): Promise<Product | null> {
    if (!this.productsStore.has(id)) return null;

    this.productsStore.set(id, product);

    return product;
  }

  async delete(id: string): Promise<boolean> {
    return this.productsStore.delete(id);
  }
}
