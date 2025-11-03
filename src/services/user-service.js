import { ServerConfig } from "../config/index.js";
import {
  EmailVerificationRepository,
  UserRepository,
} from "../repository/index.js";
import { sendEmail } from "../utils/Email/email.js";
import { Token } from "../utils/index.js";
import bcrypt from "bcrypt";
import { StatusCodes } from "http-status-codes";
import Otp from "../models/Otp.js";
import { transporter } from "../config/email-config.js";
import UserDetails from "../models/UserDetails.js";
import Role from "../models/Role.js";

class UserService {
  constructor() {
    this.userRepository = new UserRepository();
    this.emailVerificationRepository = new EmailVerificationRepository();
  }

  // Helper to split incoming data into core user data and extended details
  _splitUserAndDetails(data = {}) {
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

    const coreData = { ...data };
    const details = {};
    detailFields.forEach((f) => {
      if (Object.prototype.hasOwnProperty.call(coreData, f)) {
        details[f] = coreData[f];
        delete coreData[f];
      }
    });
    return { coreData, details };
  }

  hashPassword(password) {
    if (!password) {
      throw new Error("Password is required for hashing");
    }

    const saltRounds = Number(ServerConfig.SALT) || 10;
    const salt = bcrypt.genSaltSync(saltRounds);
    const hashedPassword = bcrypt.hashSync(password, salt);
    return hashedPassword;
  }

  compare(plainPassword, hashedPassword) {
    return bcrypt.compareSync(plainPassword, hashedPassword);
  }

  async getUserByEmail(email) {
    try {
      const user = await this.userRepository.findBy({ email });
      return user;
    } catch (error) {
      throw error;
    }
  }

  async signup(data, res) {
    try {
      const existingUser = await this.getUserByEmail(data.email);
      if (existingUser) {
        throw new Error("Email already exists.");
      }
      // Normalize roles (accept 'role' single value or 'roles' array); map to lowercase
      let rolesInput = [];
      if (data.roles && Array.isArray(data.roles)) rolesInput = data.roles;
      else if (data.role) rolesInput = [data.role];
      else rolesInput = data.roles ? [data.roles] : [];
      const rolesNormalized =
        rolesInput.length > 0
          ? rolesInput.map((r) => String(r).toLowerCase())
          : ["user"];

      // Resolve role names to Role document IDs (case-insensitive)
      const roleQueries = rolesNormalized.map((r) => ({
        name: new RegExp(`^${r}$`, "i"),
      }));
      const roleDocs = await Role.find({ $or: roleQueries });
      if (roleDocs && roleDocs.length > 0) {
        data.roles = roleDocs.map((rd) => rd._id);
      } else {
        // Fallback: find default 'User' role
        const defaultRole = await Role.findOne({
          name: new RegExp("^user$", "i"),
        });
        data.roles = defaultRole ? [defaultRole._id] : [];
      }

      // We no longer use a separate username field. Require and normalize 'name'.
      if (!data.name) {
        throw new Error("Name is required");
      }
      data.name = String(data.name).trim();

      // Hash password and store in passwordHash (schema expects passwordHash)
      if (data.password) {
        data.passwordHash = this.hashPassword(data.password);
        delete data.password;
      }

      // Create user with unverified status
      // Split details and core data so extended fields go into UserDetails
      const { coreData: signupCore, details: signupDetails } =
        this._splitUserAndDetails(data);

      if (signupDetails && Object.keys(signupDetails).length > 0) {
        const ud = await UserDetails.create(signupDetails);
        signupCore.userDetails = ud._id;
      }

      const user = await this.userRepository.create({
        ...signupCore,
        emailVerified: false,
        phoneVerified: false,
      });

      // OTP generation
      const emailOtp = Math.floor(1000 + Math.random() * 9000).toString();
      const phoneOtp = "1234"; // Simulated phone OTP
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

      await Otp.findOneAndUpdate(
        { email: data.email },
        { email: data.email, emailOtp, phoneOtp, expiresAt },
        { upsert: true, new: true }
      );

      // Send email OTP
      await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: data.email,
        subject: "Email Verification OTP",
        html: `<p>Hi ${data.name},</p><p>Your OTP is: <strong>${emailOtp}</strong></p><p>It will expire in 15 minutes.</p>`,
      });

      // Simulate SMS
      console.log(
        `Simulated SMS to ${data.phone || data.mobile}: Your OTP is ${phoneOtp}`
      );

      // NOTE: Don’t set tokens yet, wait until OTP verification is complete
      return {
        success: true,
        message: "User created. OTP sent to email and phone.",
        userId: user._id,
        name: data.name,
      };
    } catch (error) {
      throw error;
    }
  }

  async sendOtpIfNotVerified(email) {
    try {
      const user = await this.getUserByEmail(email);

      if (!user) {
        throw new Error("User not found");
      }

      if (user.emailVerified && user.phoneVerified) {
        return {
          success: true,
          message: "User already verified",
        };
      }

      // Generate OTPs
      const emailOtp = Math.floor(1000 + Math.random() * 9000).toString();
      const phoneOtp = "1234"; // Simulated phone OTP
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

      await Otp.findOneAndUpdate(
        { email },
        { email, emailOtp, phoneOtp, expiresAt },
        { upsert: true, new: true }
      );

      // Send Email OTP
      await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: email,
        subject: "OTP Verification Required",
        html: `<p>Hi ${user.name},</p><p>Your OTP is: <strong>${emailOtp}</strong></p><p>Expires in 15 minutes.</p>`,
      });

      console.log(`Simulated SMS to ${user.phone}: Your OTP is ${phoneOtp}`);

      return {
        success: true,
        message: "OTP sent to email and phone",
      };
    } catch (err) {
      throw err;
    }
  }

  async findByName(name) {
    try {
      console.log("searching name:", name);
      const user = await this.userRepository.findByUsername(name); // repository searches 'name' now
      return user;
    } catch (error) {
      throw error;
    }
  }

  async findByEmail(email) {
    try {
      const user = await this.userRepository.findBy({ email });
      return user;
    } catch (error) {
      throw error;
    }
  }

  // Add service method for suggestions
  async getSimilarNames(name) {
    try {
      const suggestions = await this.userRepository.findSimilarUsernames(name);
      return suggestions;
    } catch (error) {
      throw error;
    }
  }

  async googlesignup(data, referralCode = null, res) {
    console.log("referralCode in service", referralCode);
    try {
      if (data.password) {
        data.passwordHash = this.hashPassword(data.password);
        delete data.password;
      }

      const existingUser = await this.getUserByEmail(data.email);

      console.log("existingUser", existingUser);

      //roles: ['BUSINESS_OWNER'],

      // normalize role checks (case-insensitive)
      const dataRoles = Array.isArray(data.roles)
        ? data.roles.map((r) => String(r).toLowerCase())
        : [String(data.roles || "").toLowerCase()];

      // Map existing user's roles (which may be populated Role docs) to lowercase names
      const existingRolesNames = existingUser
        ? (existingUser.roles || []).map((r) =>
            r && r.name ? String(r.name).toLowerCase() : String(r).toLowerCase()
          )
        : [];

      if (
        existingUser &&
        existingRolesNames.includes("business_owner") &&
        dataRoles.includes("user")
      ) {
        throw new Error("A business owner cannot sign up as a user.");
      }

      if (
        existingUser &&
        existingRolesNames.includes("user") &&
        dataRoles.includes("business_owner")
      ) {
        throw new Error("A user cannot sign up as a business owner.");
      }

      // Check if email doesn't exists

      if (!existingUser) {
        console.log("data in service", data);
        // split details and create userDetails if any
        const { coreData: ggCore, details: ggDetails } =
          this._splitUserAndDetails(data);
        if (ggDetails && Object.keys(ggDetails).length > 0) {
          const ud = await UserDetails.create(ggDetails);
          ggCore.userDetails = ud._id;
        }
        const user = await this.userRepository.create(ggCore);
        if (referralCode) {
          user.my_balance = 50;
          await user.save();
          await this.tanxRepository.create({
            user: user._id,
            amount: 50,
            status: "COMPLETED",
          });
          const referringUser = await this.userRepository.findBy({
            referralCode: referralCode,
          });
          if (referringUser) {
            referringUser.my_balance += 50;
            await referringUser.save();
            await this.tanxRepository.create({
              user: referringUser._id,
              amount: 50,
              status: "COMPLETED",
            });
          }
        }

        const { accessToken, refreshToken, accessTokenExp, refreshTokenExp } =
          await Token.generateTokens(user);
        Token.setTokensCookies(
          res,
          accessToken,
          refreshToken,
          accessTokenExp,
          refreshTokenExp
        );
        if (dataRoles.includes("user")) {
          return {
            accessToken,
            refreshToken,
            accessTokenExp,
            refreshTokenExp,
            user,
            exist_user: false,
          };
        } else {
          return { user: user, exist_user: false };
        }
      } else {
        const { accessToken, refreshToken, accessTokenExp, refreshTokenExp } =
          await Token.generateTokens(existingUser);
        Token.setTokensCookies(
          res,
          accessToken,
          refreshToken,
          accessTokenExp,
          refreshTokenExp
        );
        console.log("existingUser in businessSignup", existingUser);
        if (dataRoles.includes("user")) {
          return {
            accessToken,
            refreshToken,
            accessTokenExp,
            refreshTokenExp,
            user: existingUser,
            exist_user: true,
          };
        } else {
          var exist_user = false;
          if (
            existingUser.business_category &&
            existingUser.business_category != ""
          ) {
            exist_user = true;
            return {
              accessToken,
              refreshToken,
              accessTokenExp,
              refreshTokenExp,
              user: existingUser,
              exist_user: exist_user,
            };
          } else {
            return { user: existingUser, exist_user: exist_user };
          }
        }
      }
    } catch (error) {
      throw error;
    }
  }

  async businessSignup(data, res) {
    console.log("data in busigfgfnessSignup", data);
    try {
      if (data.password) {
        data.passwordHash = this.hashPassword(data.password);
        delete data.password;
      }

      console.log("data is here", data);

      const existingUser = await this.getUserByEmail(data.email);

      console.log("existingUser in businessSignup", existingUser);
      // Check if email doesn't exists
      if (existingUser) {
        // split incoming data for core and details
        const { coreData: bsUpdateCore, details: bsUpdateDetails } =
          this._splitUserAndDetails(data);

        const user = await this.userRepository.update(
          existingUser._id,
          bsUpdateCore
        );

        // update or create UserDetails for existing user
        if (bsUpdateDetails && Object.keys(bsUpdateDetails).length > 0) {
          if (user && user.userDetails) {
            await UserDetails.findByIdAndUpdate(
              user.userDetails,
              bsUpdateDetails,
              {
                new: true,
              }
            );
          } else {
            const ud = await UserDetails.create(bsUpdateDetails);
            await User.findByIdAndUpdate(existingUser._id, {
              userDetails: ud._id,
            });
          }
        }

        const { accessToken, refreshToken, accessTokenExp, refreshTokenExp } =
          await Token.generateTokens(existingUser);
        Token.setTokensCookies(
          res,
          accessToken,
          refreshToken,
          accessTokenExp,
          refreshTokenExp
        );
        return {
          accessToken,
          refreshToken,
          accessTokenExp,
          refreshTokenExp,
          user: user,
        };
      }

      const { coreData: bsCore, details: bsDetails } =
        this._splitUserAndDetails(data);
      if (bsDetails && Object.keys(bsDetails).length > 0) {
        const ud = await UserDetails.create(bsDetails);
        bsCore.userDetails = ud._id;
      }
      const user = await this.userRepository.create(bsCore);

      const { accessToken, refreshToken, accessTokenExp, refreshTokenExp } =
        await Token.generateTokens(user);
      Token.setTokensCookies(
        res,
        accessToken,
        refreshToken,
        accessTokenExp,
        refreshTokenExp
      );
      console.log("user in businessSignup", user);
      return {
        accessToken,
        refreshToken,
        accessTokenExp,
        refreshTokenExp,
        user,
      };
    } catch (error) {
      console.log("error in businessSignup", error.message);
      throw error;
    }
  }

  async verifyEmail(email, otp) {
    const existingUser = await this.userRepository.getUserByEmail(email);

    // Check if email doesn't exists
    if (!existingUser) {
      return res
        .status(404)
        .json({ status: "failed", message: "Email doesn't exists" });
    }

    // Check if email is already verified
    if (existingUser.is_verified) {
      return res
        .status(400)
        .json({ status: "failed", message: "Email is already verified" });
    }

    // Check if there is a matching email verification OTP
    const emailVerification = await this.emailVerificationRepository.findBy({
      userId: existingUser._id,
      otp,
    });
    // const emailVerification = await EmailVerification.findOne({ userId: existingUser._id, otp });
    if (!emailVerification) {
      if (!existingUser.is_verified) {
        const otp = Math.floor(100000 + Math.random() * 900000);
        await this.emailVerificationRepository.create({
          userId: existingUser._id,
          otp,
        });

        await sendEmailVerificationOTP(req, existingUser);
        return res.status(400).json({
          status: "failed",
          message: "Invalid OTP, new OTP sent to your email",
        });
      }
      return res.status(400).json({ status: "failed", message: "Invalid OTP" });
    }

    // Check if OTP is expired
    const currentTime = new Date();
    // 15 * 60 * 1000 calculates the expiration period in milliseconds(15 minutes).
    const expirationTime = new Date(
      emailVerification.createdAt.getTime() + 15 * 60 * 1000
    );
    if (currentTime > expirationTime) {
      // OTP expired, send new OTP
      await sendEmailVerificationOTP(req, existingUser);
      return res.status(400).json({
        status: "failed",
        message: "OTP expired, new OTP sent to your email",
      });
    }

    // OTP is valid and not expired, mark email as verified
    existingUser.is_verified = true;
    await existingUser.save();

    // Delete email verification document
    await EmailVerification.deleteMany({ userId: existingUser._id });
  }

  async signin(data, res) {
    console.log("data in signin", data);
    try {
      const user = await this.getUserByEmail(data.email);
      if (!user) {
        throw {
          message: "no user found",
        };
      }

      console.log("user in signin", user.passwordHash);
      // Check if the password matches
      // Use the compare method to check the password
      console.log("data.password in signin", data.password);

      // Compare plain password with hashed password from DB
      if (!this.compare(data.password, user.passwordHash)) {
        throw {
          message: "incorrect password",
        };
      }

      if (!user.emailVerified) {
        throw {
          message: "Email is not verified",
        };
      }
      if (!user.phoneVerified) {
        throw {
          message: "Phone number is not verified",
        };
      }

      const { accessToken, refreshToken, accessTokenExp, refreshTokenExp } =
        await Token.generateTokens(user);

      Token.setTokensCookies(
        res,
        accessToken,
        refreshToken,
        accessTokenExp,
        refreshTokenExp
      );

      return {
        accessToken,
        refreshToken,
        accessTokenExp,
        refreshTokenExp,
        user,
      };
    } catch (error) {
      throw error;
    }
  }

  async changeUserPassword(id, password) {
    try {
      const newHashPassword = this.hashPassword(password);
      await this.userRepository.update(id, { passwordHash: newHashPassword });
    } catch (error) {
      throw error;
    }
  }
  async sendUserPasswordResetEmail(email) {
    try {
      const user = await this.getUserByEmail(email);

      if (!user) {
        return res
          .status(404)
          .json({ status: "failed", message: "Email doesn't exist" });
      }
      // Generate token for password reset
      const token = await Token.generateTokenForResetPassword(user);
      // Reset Link
      const resetLink = `${process.env.FRONTEND_HOST}/account/reset-password-confirm/${user._id}/${token}`;

      // Send password reset email
      sendEmail(
        user.email,
        "Password Reset",
        `<p>Hello ${user.name},</p><p>Please <a href="${resetLink}">click here</a> to reset your password.</p>`
      );
    } catch (error) {
      throw error;
      console.log("error in sendUserPasswordResetEmail", error);
    }
  }

  async userPasswordReset(id, token, password) {
    try {
      // Find user by ID
      const user = this.userRepository.get(id);
      if (!user) {
        return res
          .status(404)
          .json({ status: "failed", message: "User not found" });
      }

      Token.verifyResetToken(token);

      const hashedPassword = this.hashPassword(password);

      await this.userRepository.updatePassword(id, {
        passwordHash: hashedPassword,
      });
    } catch (error) {
      throw error;
    }
  }
}

//createWithdrawRequest
export async function createWithdrawRequest(req, res) {
  try {
    //check if the user bank is present
    const user = await userService.get(req.body.userId);
    if (!user.bank_accounts) {
      throw new AppError("User bank account not found", StatusCodes.NOT_FOUND);
    }

    //check usr balance is greater than the requested amount
    if (user.balance < req.body.amount) {
      throw new AppError("Insufficient balance", StatusCodes.BAD_REQUEST);
    }

    //insert in withdraw request table
    const withdrawRequest = {
      userId: req.body.userId,
      amount: req.body.amount,
      status: "PENDING",
      processedAt: Date.now(),
    };

    console.log("withdrawRequest  data", withdrawRequest);

    //insert in withdraw request table using model
    const response = this.userRepository.create(withdrawRequest);

    SuccessResponse.data = response;
    SuccessResponse.message = "Successfully created the withdraw request";
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res.status(error.statusCode).json(ErrorResponse);
  }
}

export default UserService;
