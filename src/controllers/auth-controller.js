import { FileUpload } from "../middlewares/index.js";
import UserRefreshToken from "../models/UserRefreshToken.js";
import UserService from "../services/user-service.js";
import { generateUniqueCode } from "../utils/helpers/unique-code.js";
import { StatusCodes } from "http-status-codes";
import { promisify } from "util";
const singleUploader = promisify(FileUpload.upload.single("image"));
import { transporter } from "../config/email-config.js";
import User from "../models/User.js";

import { Token } from "../utils/index.js";
const escrowApiBaseUrl = process.env.ESCROW_API_BASE_URL || "";

const userService = new UserService();
export const businessSignup = async (req, res) => {
  try {
    await singleUploader(req, res);

    if (!req.file) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ error: "Please upload an image" });
    }

    var filename = "";

    if (req.file) {
      filename = req.file.filename;
    }

    console.log("fillename", filename);

    // Map request fields to schema-friendly fields
    const phone = req.body.contact_number || req.body.phone || req.body.mobile;
    if (!phone) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({
          success: false,
          message: "Phone (contact_number) is required",
        });
    }

    const response = await userService.businessSignup(
      {
        email: req.body.email,
        password: req.body.password,
        name: req.body.name,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        roles: req.body.roles || req.body.role,
        business_name: req.body.business_name,
        image: filename,
        business_category: req.body.business_category,
        phone: phone,
        opening_time: req.body.opening_time || "",
        closing_time: req.body.closing_time || "",
        lat: req.body.lat || "",
        long: req.body.long || "",
        address: req.body.address || "",
        description: req.body.description || "",
      },
      res
    );

    console.log("Response from business signup:", response);

    return res.status(201).json({
      success: true,
      message: "Successfully created a new user",
      data: response,
      err: {},
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Something went wrong",
      data: {},
      success: false,
      err: err,
    });
  }
};

import Otp from "../models/Otp.js";
import axios from "axios";

export const verifySignupOtps = async (req, res) => {
  try {
    const { email, emailOtp } = req.body;

    if (!email || !emailOtp) {
      return res
        .status(400)
        .json({ success: false, message: "All OTP fields are required" });
    }

    const otpRecord = await Otp.findOne({ email });

    if (
      !otpRecord ||
      otpRecord.expiresAt < new Date() ||
      otpRecord.emailOtp !== emailOtp
      // otpRecord.phoneOtp !== phoneOtp
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid or expired OTPs" });
    }

    // Update user to mark as verified
    const user = await User.findOneAndUpdate(
      { email },
      { emailVerified: true, phoneVerified: true },
      { new: true }
    );

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    await Otp.deleteOne({ email });

    const { accessToken, refreshToken, accessTokenExp, refreshTokenExp } =
      await Token.generateTokens(user);

    Token.setTokensCookies(
      res,
      accessToken,
      refreshToken,
      accessTokenExp,
      refreshTokenExp
    );
    return res.status(200).json({
      success: true,
      message: "OTP verified and user marked as verified.",
      userId: user._id,
      user,
      accessToken,
      refreshToken,
      accessTokenExp,
      refreshTokenExp,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "OTP verification failed",
      error: error.message,
    });
  }
};

// Controller Example
export const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required" });
    }

    const result = await userService.sendOtpIfNotVerified(email);

    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Failed to send OTP",
      error: err.message,
    });
  }
};

export const signup = async (req, res) => {
  try {
    console.log("Request Body user signup:", req.body);

    // Normalize input to schema fields
    const phone = req.body.phone || req.body.mobile;
    if (!phone) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, message: "Phone (mobile) is required" });
    }

    const response = await userService.signup(
      {
        email: req.body.email,
        password: req.body.password,
        name: req.body.name,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        dob: req.body.dob,
        roles: req.body.roles || req.body.role,
        phone: phone,
      },
      res
    );

    return res.status(201).json({
      success: true,
      message: "Successfully created a new user",
      data: response,
      err: {},
    });
  } catch (err) {
    console.log(err);
    let status = 500;
    let message = "Something went wrong";
    if (err.message && err.message.includes("Email already exists")) {
      status = 400;
      message = err.message;
    }
    return res.status(status).json({
      message,
      data: {},
      success: false,
      err: err.message,
    });
  }
};

export const googleLogin = async (req, res) => {
  try {
    console.log("Request Body user signup:", req.body);

    const phone = req.body.phone || req.body.mobile;

    const response = await userService.googlesignup(
      {
        email: req.body.email,
        password: req.body.password,
        name: req.body.name,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        dob: req.body.dob,
        roles: req.body.roles || req.body.role,
        phone: phone,
        referralCode: generateUniqueCode(),
      },
      req.body.referralCode,
      res
    );
    return res.status(201).json({
      success: true,
      message: "Successfully created a new user",
      data: response,
      err: {},
    });
  } catch (err) {
    console.log(err.message);
    return res.status(500).json({
      message: err.message,
      data: {},
      success: false,
      err: err,
    });
  }
};

export const verifyEmail = async (req, res) => {
  try {
    // Extract request body parameters
    const { email, otp } = req.body;

    // Check if all required fields are provided
    if (!email || !otp) {
      return res
        .status(400)
        .json({ status: "failed", message: "All fields are required" });
    }

    await userService.verifyEmail(email, otp);
    return res
      .status(200)
      .json({ status: "success", message: "Email verified successfully" });
  } catch (error) {
    res.status(500).json({
      status: "failed",
      message: "Unable to verify email, please try again later",
    });
  }
};

export const login = async (req, res) => {
  try {
    console.log("Request Body user login:", req.body);
    // Expect { email, password }
    if (!req.body.email || !req.body.password) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, message: "Email and password are required" });
    }

    const token = await userService.signin(
      { email: req.body.email, password: req.body.password },
      res
    );
    return res.status(200).json({
      success: true,
      message: "Successfully logged in",
      data: token,
      err: {},
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong",
      data: {},
      success: false,
      err: error,
    });
  }
};

export const userProfile = async (req, res) => {
  try {
    let user = req.user;

    if (!user.escrowUserId) {
      return res.status(200).json({
        success: true,
        message: "Successfully fetched the user profile",
        data: user._doc,
        err: {},
      });
    }

    const response = await axios.post(
      `${escrowApiBaseUrl}/escrow/user/account/info`,
      {
        user_id: user._doc.escrowUserId,
      },

      {
        headers: {
          "Content-Type": "application/json",
          "x-api-token": process.env.API_TOKEN,
          apiToken: process.env.API_TOKEN,
        },
      }
    );

    user = { ...user._doc, voltaInfo: response.data.data };

    return res.status(200).json({
      success: true,
      message: "Successfully fetched the user profile",
      data: user,
      err: {},
    });
  } catch (error) {
    console.log(
      "Error fetching user profile in auth-controller:",
      error.message
    );
    return res.status(500).json({
      message: "Something went wrong",
      data: {},
      success: false,
      err: error,
    });
  }
};

export const logout = async (req, res) => {
  try {
    // Optionally, you can blacklist the refresh token in the database

    const refreshToken =
      req.cookies.refreshToken || req.headers["x-refresh-token"];
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    res.clearCookie("is_auth");

    if (refreshToken) {
      await UserRefreshToken.findOneAndDelete({ token: refreshToken });
    }

    res.status(200).json({ status: "success", message: "Logout successful" });
  } catch (error) {
    res.status(500).json({
      status: "failed",
      message: "Unable to logout, please try again later",
    });
  }
};

export const changeUserPassword = async (req, res) => {
  try {
    const { password, password_confirmation } = req.body;

    // Check if both password and password_confirmation are provided
    if (!password || !password_confirmation) {
      return res.status(400).json({
        status: "failed",
        message: "New Password and Confirm New Password are required",
      });
    }

    // Check if password and password_confirmation match
    if (password !== password_confirmation) {
      return res.status(400).json({
        status: "failed",
        message: "New Password and Confirm New Password don't match",
      });
    }
    // above part will be in middleware ^

    // Update user's password
    await userService.changeUserPassword(req.user._id, password);

    // Send success response
    res
      .status(200)
      .json({ status: "success", message: "Password changed successfully" });
  } catch (error) {
    console.log("Error changing password:", error);
    res.status(500).json({
      status: "failed",
      message: "Unable to change password, please try again later",
    });
  }
};

export const sendUserPasswordResetEmail = async (req, res) => {
  try {
    const { email } = req.body;
    // Check if email is provided
    if (!email) {
      return res
        .status(400)
        .json({ status: "failed", message: "Email field is required" });
    }
    userService.sendUserPasswordResetEmail(email);
    // Send success response
    res.status(200).json({
      status: "success",
      message: "Password reset email sent. Please check your email.",
    });
  } catch (error) {
    res.status(500).json({
      status: "failed",
      message: "Unable to send password reset email. Please try again later.",
    });
  }
};

// Password Reset
export const userPasswordReset = async (req, res) => {
  try {
    const { password, password_confirmation } = req.body;
    const { id, token } = req.params;
    // Check if password and password_confirmation are provided
    if (!password || !password_confirmation) {
      return res.status(400).json({
        status: "failed",
        message: "New Password and Confirm New Password are required",
      });
    }

    // Check if password and password_confirmation match
    if (password !== password_confirmation) {
      return res.status(400).json({
        status: "failed",
        message: "New Password and Confirm New Password don't match",
      });
    }
    userService.userPasswordReset(id, token, password, password_confirmation);
    // Send success response
    res
      .status(200)
      .json({ status: "success", message: "Password reset successfully" });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(400).json({
        status: "failed",
        message: "Token expired. Please request a new password reset link.",
      });
    }
    return res.status(500).json({
      status: "failed",
      message: "Unable to reset password. Please try again later.",
    });
  }
};

export const searchByName = async (req, res) => {
  try {
    const { name } = req.query;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({
        status: "failed",
        message: "Name is required",
        suggestions: [],
      });
    }

    const trimmed = name.trim();

    // Search for exact match
    const user = await userService.findByName(trimmed);

    if (user) {
      return res.status(200).json({
        status: "success",
        data: user,
        exact_match: true,
        suggestions: [],
      });
    }

    // get suggestions by similar names
    const suggestions = await userService.getSimilarNames(trimmed);

    return res.status(404).json({
      status: "failed",
      message: "User not found",
      suggestions: suggestions.map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
      })),
      exact_match: false,
    });
  } catch (error) {
    console.log("error:", error.message);
    res.status(500).json({
      status: "failed",
      message: "Unable to search user by name",
      suggestions: [],
    });
  }
};

export const checkEmailExists = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await userService.findByEmail(email);
    res.json({
      exists: !!user,
      emailVerified: user?.emailVerified,
      phoneVerified: user?.phoneVerified,
    });
  } catch (error) {
    console.log("Error checking email existence:", error?.message);
    res.status(500).json({ error: "Server error" });
  }
};

export const accountInfo = async (req, res) => {
  try {
    let user = req.user;

    const response = await axios.post(
      `${escrowApiBaseUrl}/escrow/user/account/info`,
      {
        user_id: user._doc.escrowUserId,
      },
      {
        headers: {
          "Content-Type": "application/json",
          "x-api-token": process.env.API_TOKEN,
          apiToken: process.env.API_TOKEN,
        },
      }
    );

    return res.status(200).json({
      success: true,
      message: "Successfully fetched the user profile",
      data: response.data.data,
      err: {},
    });
  } catch (error) {
    console.log(
      "Error fetching user profile in auth-controller:",
      error.message
    );
    return res.status(500).json({
      message: "Something went wrong",
      data: {},
      success: false,
      err: error,
    });
  }
};

export const AddBeneficiary = async (req, res) => {
  try {
    const { account_number, bank_name, ifsc_code, name } = req.body;

    console.log("Request Body add beneficiary:", req.body);
    // Validate input
    if (!account_number || !bank_name || !ifsc_code || !name) {
      return res.status(400).json({
        status: "failed",
        message: "All fields are required",
      });
    }
    const beneficiaryData = {
      account_number: account_number,
      bank_name: bank_name,
      ifsc_code: ifsc_code,
      name: name,
    };

    const response = await axios.post(
      `${escrowApiBaseUrl}/user/payment/add-bank-details`,
      { user_id: req.user.escrowUserId, ...beneficiaryData },
      {
        headers: {
          "Content-Type": "application/json",
          "x-api-token": process.env.API_TOKEN,
          apiToken: process.env.API_TOKEN,
        },
      }
    );

    console.log("Response from add beneficiary:", response.data);

    if (!response.data.success) {
      return res.status(400).json({
        status: "failed",
        message: response.data.message || "Failed to add beneficiary",
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Beneficiary added successfully",
      data: response.data.data,
    });

    // Call service to add beneficiary
  } catch (error) {
    console.log("Error adding beneficiary:", error.message);
    return res.status(500).json({
      status: "failed",
      message: "Unable to add beneficiary. Please try again later.",
    });
  }
};

export const getAllBeneficiaryAcc = async (req, res) => {
  try {
    const response = await axios.post(
      `${escrowApiBaseUrl}/user/payment/user-banks-detail`,
      { user_id: req.user.escrowUserId },
      {
        headers: {
          "Content-Type": "application/json",
          "x-api-token": process.env.API_TOKEN,
          apiToken: process.env.API_TOKEN,
        },
      }
    );

    return res.status(200).json({
      status: "success",
      message: "Beneficiaries fetched successfully",
      data: response.data.data,
    });
  } catch (error) {
    console.log("Error fetching beneficiaries:", error.message);
    return res.status(500).json({
      status: "failed",
      message: "Unable to fetch beneficiaries. Please try again later.",
    });
  }
};
