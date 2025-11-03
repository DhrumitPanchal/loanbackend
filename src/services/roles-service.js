import { RoleRepository } from "../repository/role-repository.js";
import { StatusCodes } from "http-status-codes";
import AppError from "../utils/errors/app-error.js";

class RolesService {
  constructor() {
    this.roleRepository = new RoleRepository();
  }

  async create(data) {
    try {
      const role = await this.roleRepository.create(data);
      return role;
    } catch (error) {
      throw new AppError(
        "Cannot create role",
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
      // populate module reference inside modulePermissions
      const populateFields = ["modulePermissions.module"];
      const roles = await this.roleRepository.getAll(
        parsedFilters,
        parsedSort,
        pageNum,
        limitNum,
        populateFields
      );
      return roles;
    } catch (error) {
      throw new AppError(
        "Cannot fetch roles",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async get(id) {
    try {
      const role = await this.roleRepository.get(id, [
        "modulePermissions.module",
      ]);
      return role;
    } catch (error) {
      throw new AppError(
        "Cannot fetch role",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async update(id, data) {
    try {
      const role = await this.roleRepository.update(id, data);
      return role;
    } catch (error) {
      throw new AppError(
        "Cannot update role",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async delete(id) {
    try {
      const result = await this.roleRepository.destroy(id);
      return result;
    } catch (error) {
      throw new AppError(
        "Cannot delete role",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }
}

export default RolesService;
