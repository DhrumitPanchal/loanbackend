import { StatusCodes } from "http-status-codes";
import EnquiriesService from "../services/enquiries-service.js";
import { SuccessResponse, ErrorResponse } from "../utils/common/index.js";

const enquiriesService = new EnquiriesService();

export async function createEnquiry(req, res) {
  try {
    // Ensure user is authenticated
    if (!req.user) {
      ErrorResponse.error = { explanation: "Authentication required" };
      return res.status(StatusCodes.UNAUTHORIZED).json(ErrorResponse);
    }

    // Ensure user is admin
    const roles = Array.isArray(req.user.roles)
      ? req.user.roles
      : [req.user.roles];
    const isAdmin = roles.some((r) => String(r).toLowerCase() === "admin");
    if (!isAdmin) {
      ErrorResponse.error = { explanation: "Admin role required" };
      return res.status(StatusCodes.FORBIDDEN).json(ErrorResponse);
    }

    const data = { ...req.body };
    // If createdBy not provided, use authenticated user if available
    if (!data.createdBy && req.user && req.user._id) {
      data.createdBy = req.user._id;
    }
    const enquiry = await enquiriesService.create(data);
    SuccessResponse.data = enquiry;
    SuccessResponse.message = "Enquiry created successfully";
    return res.status(StatusCodes.CREATED).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function getEnquiries(req, res) {
  try {
    const enquiries = await enquiriesService.getAll(req.query);
    SuccessResponse.data = enquiries;
    SuccessResponse.message = "Successfully fetched enquiries";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function getEnquiry(req, res) {
  try {
    const enquiry = await enquiriesService.get(req.params.id);
    if (!enquiry) {
      ErrorResponse.error = `Enquiry with id ${req.params.id} not found`;
      return res.status(StatusCodes.NOT_FOUND).json(ErrorResponse);
    }
    SuccessResponse.data = enquiry;
    SuccessResponse.message = "Successfully fetched the enquiry";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function updateEnquiry(req, res) {
  try {
    const enquiryId = req.params.id;
    const existing = await enquiriesService.get(enquiryId);
    if (!existing) {
      ErrorResponse.error = `Enquiry with id ${enquiryId} not found`;
      return res.status(StatusCodes.NOT_FOUND).json(ErrorResponse);
    }
    // Ensure authenticated
    if (!req.user) {
      ErrorResponse.error = { explanation: "Authentication required" };
      return res.status(StatusCodes.UNAUTHORIZED).json(ErrorResponse);
    }

    // Ensure admin
    const roles = Array.isArray(req.user.roles)
      ? req.user.roles
      : [req.user.roles];
    const isAdmin = roles.some((r) => String(r).toLowerCase() === "admin");
    if (!isAdmin) {
      ErrorResponse.error = { explanation: "Admin role required" };
      return res.status(StatusCodes.FORBIDDEN).json(ErrorResponse);
    }

    const data = { ...req.body };
    const updated = await enquiriesService.update(enquiryId, data);
    SuccessResponse.data = updated;
    SuccessResponse.message = "Successfully updated the enquiry";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function deleteEnquiry(req, res) {
  try {
    // Ensure authenticated
    if (!req.user) {
      ErrorResponse.error = { explanation: "Authentication required" };
      return res.status(StatusCodes.UNAUTHORIZED).json(ErrorResponse);
    }

    // Ensure admin
    const roles = Array.isArray(req.user.roles)
      ? req.user.roles
      : [req.user.roles];
    const isAdmin = roles.some((r) => String(r).toLowerCase() === "admin");
    if (!isAdmin) {
      ErrorResponse.error = { explanation: "Admin role required" };
      return res.status(StatusCodes.FORBIDDEN).json(ErrorResponse);
    }

    const deleted = await enquiriesService.delete(req.params.id);
    SuccessResponse.data = deleted;
    SuccessResponse.message = "Successfully deleted the enquiry";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}
