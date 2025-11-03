import { UserRepository } from "../repository/index.js";
import { StatusCodes } from "http-status-codes";
import AppError from "../utils/errors/app-error.js";
import User from "../models/User.js";
import UserDetails from "../models/UserDetails.js";
class UserService {
  constructor() {
    this.userRepository = new UserRepository();
  }

  async create(data) {
    try {
      // Separate core user fields from extended userDetails fields
      const detailFields = [
        "isEmployee",
        "officialEmail",
        "officeMobile",
        "whatsappNo",
        "gender",
        "reportingTo",
        "role",
        "bloodGroup",
        "aadharCardNo",
        "branch",
        "dateOfJoining",
        "dob",
        "dateOfAnniversary",
        "panNo",
        "pfNo",
        "maritalStatus",
        "education",
        "esiNo",
        "bankAccountName",
        "bankAccountNo",
        "currentAddress",
        "permanentAddress",
        "targetDetails",
        "incentiveDetails",
        "emergencyContacts",
      ];

      const details = {};
      const coreData = { ...data };

      detailFields.forEach((f) => {
        if (Object.prototype.hasOwnProperty.call(coreData, f)) {
          details[f] = coreData[f];
          delete coreData[f];
        }
      });

      // Create UserDetails only if there is any detail data
      let userDetailsDoc = null;
      if (Object.keys(details).length > 0) {
        userDetailsDoc = await UserDetails.create(details);
        coreData.userDetails = userDetailsDoc._id;
      }

      const user = await this.userRepository.create(coreData);

      // return populated user
      const populated = await User.findById(user._id).populate("userDetails");
      return populated;
    } catch (error) {
      throw error;
    }
  }
  async getAll(query) {
    try {
      const {
        page = 1,
        limit = 10,
        filters = "{}",
        searchFields = "{}",
        sort = "{}",
        type = "",
      } = query;
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const role = type;

      // Parse JSON strings from query parameters to objects
      const parsedFilters = JSON.parse(filters);
      const parsedSearchFields = JSON.parse(searchFields);
      const parsedSort = JSON.parse(sort);

      // Build filter conditions for multiple fields
      const filterConditions = {};

      //add roles in filter conditions
      if (role) {
        filterConditions.roles = role;
      }

      for (const [key, value] of Object.entries(parsedFilters)) {
        filterConditions[key] = value;
      }

      // Build search conditions for multiple fields with partial matching
      const searchConditions = [];
      for (const [field, term] of Object.entries(parsedSearchFields)) {
        searchConditions.push({ [field]: { $regex: term, $options: "i" } });
      }
      if (searchConditions.length > 0) {
        filterConditions.$or = searchConditions;
      }

      // Build sort conditions
      const sortConditions = {};
      for (const [field, direction] of Object.entries(parsedSort)) {
        sortConditions[field] = direction === "asc" ? 1 : -1;
      }

      // Execute query with dynamic filters, sorting, and pagination
      // populate userDetails for listing
      const categories = await this.userRepository.getAll(
        filterConditions,
        sortConditions,
        pageNum,
        limitNum,
        ["userDetails"]
      );

      return categories;
    } catch (error) {
      throw new AppError(
        "Cannot fetch data of all the users",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async get(id) {
    try {
      const user = await this.userRepository.get(id, ["userDetails"]);
      return user;
    } catch (error) {
      throw new AppError("Cannot fetch data of all the users", error.message);
    }
  }

  async update(id, data) {
    console.log("update data", data);
    try {
      // Separate userDetails fields from core user fields
      const detailFields = [
        "isEmployee",
        "officialEmail",
        "officeMobile",
        "whatsappNo",
        "gender",
        "reportingTo",
        "role",
        "bloodGroup",
        "aadharCardNo",
        "branch",
        "dateOfJoining",
        "dob",
        "dateOfAnniversary",
        "panNo",
        "pfNo",
        "maritalStatus",
        "education",
        "esiNo",
        "bankAccountName",
        "bankAccountNo",
        "currentAddress",
        "permanentAddress",
        "targetDetails",
        "incentiveDetails",
        "emergencyContacts",
      ];

      const details = {};
      const coreData = { ...data };

      detailFields.forEach((f) => {
        if (Object.prototype.hasOwnProperty.call(coreData, f)) {
          details[f] = coreData[f];
          delete coreData[f];
        }
      });

      // Update core user fields
      const updatedUser = await this.userRepository.update(id, coreData);

      // Handle userDetails update/create
      if (Object.keys(details).length > 0) {
        if (updatedUser && updatedUser.userDetails) {
          // update existing details
          await UserDetails.findByIdAndUpdate(
            updatedUser.userDetails,
            details,
            {
              new: true,
            }
          );
        } else {
          // create new details and attach
          const newDetails = await UserDetails.create(details);
          await User.findByIdAndUpdate(id, { userDetails: newDetails._id });
        }
      }

      // return populated user
      const populated = await User.findById(id).populate("userDetails");
      return populated;
    } catch (error) {
      console.log("Error updating user:", error);
      throw new AppError(
        "Cannot update the user ",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async delete(id) {
    try {
      const user = await this.userRepository.deleteUser(id);
      return user;
    } catch (error) {
      if (error.statusCode === StatusCodes.NOT_FOUND) {
        throw new AppError(
          "The user you requested to delete is not present",
          error.statusCode
        );
      }
      throw new AppError(
        "Cannot delete the user ",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async updateFavCoupons(userId, couponId) {
    try {
      const user = await this.get(userId);
      if (!user) {
        throw new AppError("User not found", StatusCodes.NOT_FOUND);
      }

      // Check if the coupon exists in the array
      const couponExists = user.favourite_coupons.some(
        (coupon) => coupon._id.toString() === couponId
      );

      if (couponExists) {
        // Remove all matching coupons
        user.favourite_coupons = user.favourite_coupons.filter(
          (coupon) => coupon._id.toString() !== couponId
        );
      } else {
        // Add the coupon if it doesn't exist
        user.favourite_coupons.push(couponId);
      }

      const updatedUser = await user.save();
      return updatedUser;
    } catch (error) {
      console.error("Error updating favorite coupons:", error);
      throw new AppError(
        "Failed to update favorite coupons",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  async updateRedeemCoupons(userId, couponId) {
    try {
      const user = await this.get(userId);
      if (!user) {
        throw new AppError("User not found", StatusCodes.NOT_FOUND);
      }

      // console.log('couponId', couponId);
      // console.log('user', userId);

      //check coupon exist in coupon table
      const coupon = await this.couponRepository.get(couponId);
      if (!coupon) {
        throw new AppError("Coupon not found", StatusCodes.NOT_FOUND);
      }

      // Check if the coupon exists in the array
      const couponExists = user.redeemed_coupons.some(
        (coupon) => coupon._id.toString() === couponId
      );
      if (!couponExists) {
        user.redeemed_coupons.push(couponId);
        const updatedUser = await user.save();
        return updatedUser;
      }
    } catch (error) {
      console.error("Error updating redeem coupons:", error);
      throw new AppError(
        "Failed to update redeem coupons",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  //getWithdrawRequests
  async getWithdrawRequests(query) {
    try {
      const {
        page = 1,
        limit = 10,
        filters = "{}",
        searchFields = "{}",
        sort = "{}",
      } = query;
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);

      // Parse JSON strings from query parameters to objects
      const parsedFilters = JSON.parse(filters);
      const parsedSearchFields = JSON.parse(searchFields);
      const parsedSort = JSON.parse(sort);

      // Build filter conditions for multiple fields
      const filterConditions = {};

      for (const [key, value] of Object.entries(parsedFilters)) {
        filterConditions[key] = value;
      }

      // Build search conditions for multiple fields with partial matching
      const searchConditions = [];
      for (const [field, term] of Object.entries(parsedSearchFields)) {
        searchConditions.push({ [field]: { $regex: term, $options: "i" } });
      }
      if (searchConditions.length > 0) {
        filterConditions.$or = searchConditions;
      }

      // Build sort conditions
      const sortConditions = {};
      for (const [field, direction] of Object.entries(parsedSort)) {
        sortConditions[field] = direction === "asc" ? 1 : -1;
      }

      // Execute query with dynamic filters, sorting, and pagination
      const populateFields = ["user"];
      const withdrawRequests = await this.WithdrawRepository.getAll(
        filterConditions,
        sortConditions,
        pageNum,
        limitNum,
        populateFields
      );

      //set user details in withdrawRequests
      // for (let i = 0; i < withdrawRequests.length; i++) {
      //   const user = await this.userRepository.get(withdrawRequests[i].user);
      //   withdrawRequests[i].user_details = user;
      // }

      console.log("withdrawRequests", withdrawRequests);

      return withdrawRequests;
    } catch (error) {
      throw new AppError(
        "Cannot fetch data of all the withdraw requests",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  //updateWithdrawRequest
  async updateWithdrawRequest(id, data) {
    try {
      const withdrawRequest = await this.WithdrawRepository.update(id, data);
      return withdrawRequest;
    } catch (error) {
      throw new AppError(
        "Cannot update the withdraw request ",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  //createWithdrawRequest
  async createWithdrawRequest(data) {
    try {
      // console.log('data', data);
      const bank = await this.WithdrawRepository.create(data);

      const user = await this.userRepository.get(data.user);
      if (user) {
        user.my_balace -= data.amount;
        await user.save();
      }

      return bank;
    } catch (error) {
      throw new AppError(
        "Cannot create the withdraw request ",
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }
}

export default UserService;
