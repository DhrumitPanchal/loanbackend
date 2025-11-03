import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    addressLine: String,
    state: String,
    city: String,
    pincode: String,
  },
  { _id: false }
);

const emergencyContactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    relation: String,
    phone: { type: String, required: true },
    primary: { type: Boolean, default: false },
  },
  { _id: false }
);

const userDetailsSchema = new mongoose.Schema(
  {
    // whether this record is for an employee
    isEmployee: { type: Boolean, default: false },

    // Employment / employee specific fields
    officialEmail: {
      type: String,
      trim: true,
      lowercase: true,
      match: /^\S+@\S+\.\S+$/,
    },
    officeMobile: String,
    whatsappNo: String,
    gender: { type: String, enum: ["male", "female", "other"] },
    reportingTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    role: String,
    bloodGroup: String,
    aadharCardNo: String,
    branch: String,

    dateOfJoining: Date,
    dob: Date,
    dateOfAnniversary: Date,
    panNo: String,
    pfNo: String,
    maritalStatus: String,
    education: String,
    esiNo: String,
    bankAccountName: String,
    bankAccountNo: String,

    // Addresses
    currentAddress: addressSchema,
    permanentAddress: addressSchema,

    // Sales/targets and incentives - keep flexible
    targetDetails: { type: mongoose.Schema.Types.Mixed },
    incentiveDetails: { type: mongoose.Schema.Types.Mixed },

    // Emergency contacts
    emergencyContacts: [emergencyContactSchema],
  },
  { timestamps: true }
);

userDetailsSchema.index({ officialEmail: 1 });

const UserDetails = mongoose.model("UserDetails", userDetailsSchema);

export default UserDetails;
