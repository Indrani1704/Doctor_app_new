const mongoose = require("mongoose");

const availabilitySchema = new mongoose.Schema(
  {
    dayOfWeek: { type: Number, min: 0, max: 6, required: true }, // 0=Sunday
    startTime: { type: String, required: true }, // "09:00"
    endTime: { type: String, required: true },   // "17:00"
    slotMinutes: { type: Number, default: 30 },
  },
  { _id: false }
);

const doctorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    specialization: { type: String, required: true },
    qualification: { type: String },
    experienceYears: { type: Number, default: 0 },
    location: { type: String },
    about: { type: String, maxlength: 500 },
    photo: { type: String },
    availability: [availabilitySchema],
  

  },
  { timestamps: true }
);

// ✅ prevent OverwriteModelError
module.exports = mongoose.models.Doctor || mongoose.model("Doctor", doctorSchema);
