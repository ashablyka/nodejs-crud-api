import type { ProductsRepository } from "./products.repository.js";
import type {
  Product,
  CreateProductDto,
  ReplaceProductDto,
} from "./products.types.js";
import { NotFoundError } from "../../shared/errors.js";

export class ProductsService {
  constructor(private readonly repository: ProductsRepository) {}

  async getAll(): Promise<Product[]> {
    return this.repository.findAll();
  }

  async getById(id: string): Promise<Product> {
    const product = await this.repository.findById(id);

    if (!product) {
      throw new NotFoundError("Product not found");
    }

    return product;
  }

  async create(data: CreateProductDto): Promise<Product> {
    return this.repository.create(data);
  }

  async replace(id: string, data: ReplaceProductDto): Promise<Product> {
    const replacedProduct = await this.repository.replace(id, { id, ...data });

    if (!replacedProduct) {
      throw new NotFoundError("Product not found");
    }

    return replacedProduct;
  }

  async delete(id: string): Promise<void> {
    const deletedProduct = await this.repository.delete(id);

    if (!deletedProduct) {
      throw new NotFoundError("Product not found");
    }
  }
}
