const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    date: { type: Date, required: true },
    status: { type: String, enum: ["pending", "approved", "cancelled"], default: "pending" },
    notes: String,
  },
  { timestamps: true }
);

// prevent double booking same doctor & time
appointmentSchema.index({ doctor: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Appointment", appointmentSchema);
