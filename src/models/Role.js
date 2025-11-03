import mongoose from "mongoose";

const roleSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  modulePermissions: [
    {
      module: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Module",
        required: true,
      },
      permissions: [{ type: String }],
    },
  ],
  createdAt: { type: Date, default: Date.now },
  deletedAt: { type: Date, default: null },
});

export default mongoose.models.Role || mongoose.model("Role", roleSchema);
