import { StatusCodes } from "http-status-codes";
import ModulesService from "../services/modules-service.js";
import { SuccessResponse, ErrorResponse } from "../utils/common/index.js";

const modulesService = new ModulesService();

export async function createModule(req, res) {
  try {
    if (!req.user) {
      ErrorResponse.error = { explanation: "Authentication required" };
      return res.status(StatusCodes.UNAUTHORIZED).json(ErrorResponse);
    }

    // require admin
    const roles = Array.isArray(req.user.roles)
      ? req.user.roles
      : [req.user.roles];
    const isAdmin = roles.some((r) => String(r).toLowerCase() === "admin");
    if (!isAdmin) {
      ErrorResponse.error = { explanation: "Admin role required" };
      return res.status(StatusCodes.FORBIDDEN).json(ErrorResponse);
    }

    const data = { ...req.body };
    const moduleObj = await modulesService.create(data);
    SuccessResponse.data = moduleObj;
    SuccessResponse.message = "Module created successfully";
    return res.status(StatusCodes.CREATED).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function getModules(req, res) {
  try {
    const modules = await modulesService.getAll(req.query);
    SuccessResponse.data = modules;
    SuccessResponse.message = "Successfully fetched modules";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function getModule(req, res) {
  try {
    const moduleObj = await modulesService.get(req.params.id);
    if (!moduleObj) {
      ErrorResponse.error = `Module with id ${req.params.id} not found`;
      return res.status(StatusCodes.NOT_FOUND).json(ErrorResponse);
    }
    SuccessResponse.data = moduleObj;
    SuccessResponse.message = "Successfully fetched the module";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function updateModule(req, res) {
  try {
    const moduleId = req.params.id;
    const existing = await modulesService.get(moduleId);
    if (!existing) {
      ErrorResponse.error = `Module with id ${moduleId} not found`;
      return res.status(StatusCodes.NOT_FOUND).json(ErrorResponse);
    }

    if (!req.user) {
      ErrorResponse.error = { explanation: "Authentication required" };
      return res.status(StatusCodes.UNAUTHORIZED).json(ErrorResponse);
    }

    const roles = Array.isArray(req.user.roles)
      ? req.user.roles
      : [req.user.roles];
    const isAdmin = roles.some((r) => String(r).toLowerCase() === "admin");
    if (!isAdmin) {
      ErrorResponse.error = { explanation: "Admin role required" };
      return res.status(StatusCodes.FORBIDDEN).json(ErrorResponse);
    }

    const data = { ...req.body };
    const updated = await modulesService.update(moduleId, data);
    SuccessResponse.data = updated;
    SuccessResponse.message = "Successfully updated the module";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function deleteModule(req, res) {
  try {
    if (!req.user) {
      ErrorResponse.error = { explanation: "Authentication required" };
      return res.status(StatusCodes.UNAUTHORIZED).json(ErrorResponse);
    }

    const roles = Array.isArray(req.user.roles)
      ? req.user.roles
      : [req.user.roles];
    const isAdmin = roles.some((r) => String(r).toLowerCase() === "admin");
    if (!isAdmin) {
      ErrorResponse.error = { explanation: "Admin role required" };
      return res.status(StatusCodes.FORBIDDEN).json(ErrorResponse);
    }

    const deleted = await modulesService.delete(req.params.id);
    SuccessResponse.data = deleted;
    SuccessResponse.message = "Successfully deleted the module";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}
