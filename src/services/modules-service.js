import { ModuleRepository } from "../repository/module-repository.js";
import { StatusCodes } from "http-status-codes";
import AppError from "../utils/errors/app-error.js";

class ModulesService {
  constructor() {
    this.moduleRepository = new ModuleRepository();
  }

  async create(data) {
    try {
      const moduleObj = await this.moduleRepository.create(data);
      return moduleObj;
    } catch (error) {
      throw new AppError(
        "Cannot create module",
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

      const modules = await this.moduleRepository.getAll(
        parsedFilters,
        parsedSort,
        pageNum,
        limitNum
      );
      return modules;
    } catch (error) {
      throw new AppError(
        "Cannot fetch modules",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async get(id) {
    try {
      const moduleObj = await this.moduleRepository.get(id);
      return moduleObj;
    } catch (error) {
      throw new AppError(
        "Cannot fetch module",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async update(id, data) {
    try {
      const moduleObj = await this.moduleRepository.update(id, data);
      return moduleObj;
    } catch (error) {
      throw new AppError(
        "Cannot update module",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async delete(id) {
    try {
      const result = await this.moduleRepository.destroy(id);
      return result;
    } catch (error) {
      throw new AppError(
        "Cannot delete module",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }
}

export default ModulesService;
