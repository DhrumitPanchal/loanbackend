import Product from "../models/Product.js";
import CrudRepository from "./crud-repository.js";

class ProductRepository extends CrudRepository {
  constructor() {
    super(Product);
  }

  async findByName(name, limit = 10) {
    try {
      const products = await Product.find({
        name: { $regex: new RegExp(name, "i") },
      })
        .limit(limit)
        .exec();
      return products;
    } catch (error) {
      throw error;
    }
  }
}

export { ProductRepository };
