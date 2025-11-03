import { ProductRepository } from "../repository/product-repository.js";
import { StatusCodes } from "http-status-codes";
import AppError from "../utils/errors/app-error.js";

class ProductsService {
  constructor() {
    this.productRepository = new ProductRepository();
  }

  async create(data) {
    try {
      const product = await this.productRepository.create(data);
      return product;
    } catch (error) {
      throw new AppError(
        "Cannot create product",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async getAll(query) {
    try {
      const {
        page = 1,
        limit = 10,
        filters = "{}",
        search = "",
        searchFields = "{}",
        sort = "{}",
      } = query;
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);

      const parsedFilters = JSON.parse(filters);
      const parsedSort = JSON.parse(sort);
      const parsedSearchFields = JSON.parse(searchFields);

      const filterConditions = { ...parsedFilters };

      // Build search conditions from `searchFields` JSON (e.g. {"name":"term"})
      const searchConditions = [];
      if (parsedSearchFields && Object.keys(parsedSearchFields).length > 0) {
        for (const [field, term] of Object.entries(parsedSearchFields)) {
          if (
            term !== undefined &&
            term !== null &&
            String(term).trim() !== ""
          ) {
            searchConditions.push({
              [field]: { $regex: String(term), $options: "i" },
            });
          }
        }
      }

      // If a simple `search` string is provided, also search on name
      if (search && String(search).trim().length > 0) {
        searchConditions.push({ name: { $regex: search, $options: "i" } });
      }

      if (searchConditions.length > 0) {
        // Merge with existing $or if present
        if (filterConditions.$or && Array.isArray(filterConditions.$or)) {
          filterConditions.$or = filterConditions.$or.concat(searchConditions);
        } else {
          filterConditions.$or = searchConditions;
        }
      }

      const sortConditions = {};
      for (const [field, direction] of Object.entries(parsedSort)) {
        sortConditions[field] = direction === "asc" ? 1 : -1;
      }

      const products = await this.productRepository.getAll(
        filterConditions,
        sortConditions,
        pageNum,
        limitNum
      );

      return products;
    } catch (error) {
      throw new AppError(
        "Cannot fetch products",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async get(id) {
    try {
      const product = await this.productRepository.get(id);
      return product;
    } catch (error) {
      throw new AppError(
        "Cannot fetch product",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async update(id, data) {
    try {
      const product = await this.productRepository.update(id, data);
      return product;
    } catch (error) {
      console.log(error);
      throw new AppError(
        "Cannot update product",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async delete(id) {
    try {
      const result = await this.productRepository.destroy(id);
      return result;
    } catch (error) {
      throw new AppError(
        "Cannot delete product",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }
}

export default ProductsService;
