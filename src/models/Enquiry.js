import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema(
  {
    // Basic details
    firstName: {
      type: String,
      required: [true, "First name (as per PAN) is required"],
      trim: true,
    },
    middleName: {
      type: String,
      trim: true,
      default: "",
    },
    lastName: {
      type: String,
      required: [true, "Last name (as per PAN) is required"],
      trim: true,
    },

    // Contact details
    mobile: {
      type: String,
      required: [true, "Mobile number is required"],
      match: [/^[6-9]\d{9}$/, "Please enter a valid mobile number"],
    },
    alternatePhone: {
      type: String,
      trim: true,
      match: [/^[6-9]\d{9}$/, "Please enter a valid alternate phone number"],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid email address",
      ],
    },

    // PAN & Identity
    panNo: {
      type: String,
      required: [true, "PAN number is required"],
      uppercase: true,
      match: [/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN number format"],
    },
    dateOfBirth: {
      type: Date,
      required: false,
    },

    // Employment details
    employmentType: {
      type: String,
      enum: ["Salaried", "Self-Employed", "Business", "Other"],
      required: [true, "Employment type is required"],
    },

    // Product details
    productType: {
      type: String,
      required: [true, "Product type is required"],
      trim: true,
    },

    // Lead source
    leadSource: {
      type: String,
      enum: [
        "Website",
        "Referral",
        "Social Media",
        "Advertisement",
        "Walk-in",
        "Other",
      ],
      required: [true, "Lead source is required"],
    },

    // CRM linking
    accountManager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Account Manager is required"],
    },

    // Optional notes or comments
    remarks: {
      type: String,
      trim: true,
      default: "",
    },

    // Status tracking
    status: {
      type: String,
      enum: ["New", "In Progress", "Approved", "Rejected", "Closed"],
      default: "New",
    },

    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Enquiry = mongoose.model("Enquiry", enquirySchema);

export default Enquiry;
