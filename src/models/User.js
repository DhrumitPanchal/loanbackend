import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // core user fields only
    name: { type: String, required: true, trim: true },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: /^\S+@\S+\.\S+$/,
    },

    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    // store hashed password (handle hashing in service layer or pre-save hook)
    passwordHash: {
      type: String,
      required: true,
    },

    // basic verification flags
    emailVerified: { type: Boolean, default: false },
    phoneVerified: { type: Boolean, default: false },

    // user status & roles
    isActive: { type: Boolean, default: true },
    roles: {
      type: [String],
      enum: ["user", "admin", "underwriter", "agent"],
      default: ["user"],
    },

    // reference to extended details stored in separate collection
    userDetails: { type: mongoose.Schema.Types.ObjectId, ref: "UserDetails" },
  },
  { timestamps: true }
);

// Index for faster queries
userSchema.index({ email: 1 });
userSchema.index({ phone: 1 });
// username removed; keep indexes on email and phone

// Ensure virtual fields are serialized
userSchema.set("toJSON", { virtuals: true });
userSchema.set("toObject", { virtuals: true });

const User = mongoose.model("User", userSchema);

export default User;
