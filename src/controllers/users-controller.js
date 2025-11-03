import fs from "fs/promises";
import path from "path";
import { StatusCodes } from "http-status-codes";
import { FileUpload } from "../middlewares/index.js";
import UserService from "../services/users-service.js";
import UserAuthService from "../services/user-service.js";
import Role from "../models/Role.js";
import { SuccessResponse, ErrorResponse } from "../utils/common/index.js";
// keep imports minimal and aligned with project
const userService = new UserService();
const authUserService = new UserAuthService();

export async function getUsers(req, res) {
  try {
    const response = await userService.getAll(req.query);
    SuccessResponse.data = response;
    SuccessResponse.message = "Successfully fetched users";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res.status(error.statusCode).json(ErrorResponse);
  }
}

export async function getUser(req, res) {
  try {
    console.log("req.params.id", req.params.id);
    const response = await userService.get(req.params.id);
    console.log("userData", response);
    SuccessResponse.data = response;
    SuccessResponse.message = "Successfully fetched the user";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res.status(error.statusCode).json(ErrorResponse);
  }
}

export async function updateUser(req, res) {
  try {
    console.log("update user called");
    const userId = req.params.id;

    // Ensure the user exists before attempting update
    const existingUser = await userService.get(userId);
    if (!existingUser) {
      ErrorResponse.error = `User with id ${userId} not found`;
      return res.status(StatusCodes.NOT_FOUND).json(ErrorResponse);
    }

    // Prepare update payload aligned with schema
    const updateData = { ...req.body };
    // If password present, hash and set passwordHash
    if (updateData.password) {
      updateData.passwordHash = authUserService.hashPassword(
        updateData.password
      );
      delete updateData.password;
    }
    // Normalize roles: accept role names or IDs
    if (updateData.role && !updateData.roles) {
      updateData.roles = [updateData.role];
      delete updateData.role;
    }
    if (Array.isArray(updateData.roles)) {
      const resolvedRoles = [];
      for (const r of updateData.roles) {
        const str = String(r || "").trim();
        // If it looks like an ObjectId, keep as-is
        if (/^[0-9a-fA-F]{24}$/.test(str)) {
          resolvedRoles.push(str);
          continue;
        }
        // Otherwise treat as role name and resolve to Role._id
        const roleDoc = await Role.findOne({
          name: new RegExp(`^${str}$`, "i"),
        });
        if (roleDoc) resolvedRoles.push(roleDoc._id);
      }
      updateData.roles = resolvedRoles;
    }

    // Use the service to perform the update. The service will return the updated user.
    const updatedUser = await userService.update(userId, updateData);

    SuccessResponse.data = updatedUser;
    SuccessResponse.message = "Successfully updated the user";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    console.error("Update user error:", error);
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function deleteUser(req, res) {
  try {
    const response = await userService.delete(req.params.id);
    SuccessResponse.data = response;
    SuccessResponse.message = "Successfully deleted the user";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error.message;
    return res.status(error.statusCode).json(ErrorResponse);
  }
}
