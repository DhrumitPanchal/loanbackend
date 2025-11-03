import { StatusCodes } from "http-status-codes";
import { ErrorResponse } from "../utils/common/index.js";

export function requireAdmin(req, res, next) {
  try {
    const user = req.user;
    if (!user || !user.roles) {
      ErrorResponse.message = "Forbidden";
      ErrorResponse.error = { explanation: "Admin role required" };
      return res.status(StatusCodes.FORBIDDEN).json(ErrorResponse);
    }

    const roles = Array.isArray(user.roles) ? user.roles : [user.roles];
    const hasAdmin = roles.some((r) => {
      if (!r) return false;
      // If role is an Object (populated Role document), read its name
      if (typeof r === "object" && r.name)
        return String(r.name).toLowerCase() === "admin";
      // Otherwise assume string/id and compare directly
      return String(r).toLowerCase() === "admin";
    });
    if (!hasAdmin) {
      ErrorResponse.message = "Forbidden";
      ErrorResponse.error = { explanation: "Admin role required" };
      return res.status(StatusCodes.FORBIDDEN).json(ErrorResponse);
    }

    next();
  } catch (err) {
    ErrorResponse.message = "Forbidden";
    ErrorResponse.error = { explanation: "Admin role required" };
    return res.status(StatusCodes.FORBIDDEN).json(ErrorResponse);
  }
}
