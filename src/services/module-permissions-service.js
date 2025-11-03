import { ModulePermissionRepository } from "../repository/module-permission-repository.js";
import { StatusCodes } from "http-status-codes";
import AppError from "../utils/errors/app-error.js";

class ModulePermissionsService {
  constructor() {
    this.repo = new ModulePermissionRepository();
  }

  async create(data) {
    try {
      const obj = await this.repo.create(data);
      return obj;
    } catch (error) {
      throw new AppError(
        "Cannot create module permission",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async getAll(query) {
    try {
      const { page = 1, limit = 10, filters = "{}", sort = "{}" } = query;
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const parsedFilters = JSON.parse(filters);
      const parsedSort = JSON.parse(sort);

      const items = await this.repo.getAll(
        parsedFilters,
        parsedSort,
        pageNum,
        limitNum,
        ["module", "createdBy"]
      );
      return items;
    } catch (error) {
      throw new AppError(
        "Cannot fetch module permissions",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async get(id) {
    try {
      const item = await this.repo.get(id, ["module", "createdBy"]);
      return item;
    } catch (error) {
      throw new AppError(
        "Cannot fetch module permission",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async update(id, data) {
    try {
      const updated = await this.repo.update(id, data, ["module", "createdBy"]);
      return updated;
    } catch (error) {
      throw new AppError(
        "Cannot update module permission",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async delete(id) {
    try {
      const result = await this.repo.destroy(id);
      return result;
    } catch (error) {
      throw new AppError(
        "Cannot delete module permission",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }
}

export default ModulePermissionsService;
