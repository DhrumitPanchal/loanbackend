  import { StatusCodes } from "http-status-codes";
import RolesService from "../services/roles-service.js";
import { SuccessResponse, ErrorResponse } from "../utils/common/index.js";

const rolesService = new RolesService();

export async function createRole(req, res) {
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
    const role = await rolesService.create(data);
    SuccessResponse.data = role;
    SuccessResponse.message = "Role created successfully";
    return res.status(StatusCodes.CREATED).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function getRoles(req, res) {
  try {
    const roles = await rolesService.getAll(req.query);
    SuccessResponse.data = roles;
    SuccessResponse.message = "Successfully fetched roles";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function getRole(req, res) {
  try {
    const role = await rolesService.get(req.params.id);
    if (!role) {
      ErrorResponse.error = `Role with id ${req.params.id} not found`;
      return res.status(StatusCodes.NOT_FOUND).json(ErrorResponse);
    }
    SuccessResponse.data = role;
    SuccessResponse.message = "Successfully fetched the role";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function updateRole(req, res) {
  try {
    const roleId = req.params.id;
    const existing = await rolesService.get(roleId);
    if (!existing) {
      ErrorResponse.error = `Role with id ${roleId} not found`;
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
    const updated = await rolesService.update(roleId, data);
    SuccessResponse.data = updated;
    SuccessResponse.message = "Successfully updated the role";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function deleteRole(req, res) {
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

    const deleted = await rolesService.delete(req.params.id);
    SuccessResponse.data = deleted;
    SuccessResponse.message = "Successfully deleted the role";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}
