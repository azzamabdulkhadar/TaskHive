const mongoose = require("mongoose");

const examSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true, trim: true },
    code: { type: String, trim: true, default: "" },
    type: { type: String, enum: ["midterm", "final", "internal", "practical", "quiz", "other"], default: "final" },
    startAt: { type: Date, required: true },
    durationMin: { type: Number, min: 0, default: 180 },
    room: { type: String, trim: true, default: "" },
    notes: { type: String, default: "" },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

examSchema.index({ user: 1, startAt: 1 });

module.exports = mongoose.model("Exam", examSchema);
