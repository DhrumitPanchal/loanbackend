import { StatusCodes } from "http-status-codes";
import ModulePermissionsService from "../services/module-permissions-service.js";
import { SuccessResponse, ErrorResponse } from "../utils/common/index.js";

const service = new ModulePermissionsService();

export async function createModulePermission(req, res) {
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

    const data = { ...req.body };
    if (req.user && req.user._id) data.createdBy = req.user._id;
    const created = await service.create(data);
    SuccessResponse.data = created;
    SuccessResponse.message = "Module permission created successfully";
    return res.status(StatusCodes.CREATED).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function getModulePermissions(req, res) {
  try {
    const items = await service.getAll(req.query);
    SuccessResponse.data = items;
    SuccessResponse.message = "Successfully fetched module permissions";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function getModulePermission(req, res) {
  try {
    const item = await service.get(req.params.id);
    if (!item) {
      ErrorResponse.error = `ModulePermission with id ${req.params.id} not found`;
      return res.status(StatusCodes.NOT_FOUND).json(ErrorResponse);
    }
    SuccessResponse.data = item;
    SuccessResponse.message = "Successfully fetched the module permission";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function updateModulePermission(req, res) {
  try {
    const id = req.params.id;
    const existing = await service.get(id);
    if (!existing) {
      ErrorResponse.error = `ModulePermission with id ${id} not found`;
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
    const updated = await service.update(id, data);
    SuccessResponse.data = updated;
    SuccessResponse.message = "Successfully updated the module permission";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function deleteModulePermission(req, res) {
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

    const deleted = await service.delete(req.params.id);
    SuccessResponse.data = deleted;
    SuccessResponse.message = "Successfully deleted the module permission";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}
