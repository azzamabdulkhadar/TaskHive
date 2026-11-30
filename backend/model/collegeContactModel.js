const mongoose = require("mongoose");

const collegeContactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, trim: true, default: "" },
    category: {
      type: String,
      enum: ["faculty", "office", "hod", "admin", "hostel", "library", "transport", "emergency", "other"],
      default: "other",
    },
    phone: { type: String, trim: true, default: "" },
    email: { type: String, trim: true, lowercase: true, default: "" },
    location: { type: String, trim: true, default: "" },
    notes: { type: String, default: "" },
    isFavorite: { type: Boolean, default: false },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

collegeContactSchema.index({ user: 1, name: 1 });

module.exports = mongoose.model("CollegeContact", collegeContactSchema);
