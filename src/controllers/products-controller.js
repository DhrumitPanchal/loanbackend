import { StatusCodes } from "http-status-codes";
import ProductsService from "../services/products-service.js";
import { SuccessResponse, ErrorResponse } from "../utils/common/index.js";

const productService = new ProductsService();

export async function createProduct(req, res) {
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
    // If file uploaded via multer (multiFieldUploader), set image path
    if (req.files && req.files.image && req.files.image[0]) {
      const filename = req.files.image[0].filename;
      data.image = `/uploads/${filename}`;
    }

    // If createdBy not provided, use authenticated user if available
    if (!data.createdBy && req.user && req.user._id) {
      data.createdBy = req.user._id;
    }
    const product = await productService.create(data);
    SuccessResponse.data = product;
    SuccessResponse.message = "Product created successfully";
    return res.status(StatusCodes.CREATED).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function getProducts(req, res) {
  try {
    const products = await productService.getAll(req.query);
    SuccessResponse.data = products;
    SuccessResponse.message = "Successfully fetched products";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function getProduct(req, res) {
  try {
    const product = await productService.get(req.params.id);
    if (!product) {
      ErrorResponse.error = `Product with id ${req.params.id} not found`;
      return res.status(StatusCodes.NOT_FOUND).json(ErrorResponse);
    }
    SuccessResponse.data = product;
    SuccessResponse.message = "Successfully fetched the product";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function updateProduct(req, res) {
  try {
    const productId = req.params.id;
    const existing = await productService.get(productId);
    if (!existing) {
      ErrorResponse.error = `Product with id ${productId} not found`;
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
    if (req.files && req.files.image && req.files.image[0]) {
      const filename = req.files.image[0].filename;
      data.image = `/uploads/${filename}`;
    }

    const updated = await productService.update(productId, data);
    SuccessResponse.data = updated;
    SuccessResponse.message = "Successfully updated the product";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    console.log(error);
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}

export async function deleteProduct(req, res) {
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

    const deleted = await productService.delete(req.params.id);
    SuccessResponse.data = deleted;
    SuccessResponse.message = "Successfully deleted the product";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);
  }
}
