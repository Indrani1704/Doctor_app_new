const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Specialization = require("../models/Specialization");

dotenv.config();
mongoose.connect(process.env.MONGO_URI);

const seedSpecializations = async () => {
  const specializations = [
    { name: "Cardiologist" },
    { name: "Dermatologist" },
    { name: "Pediatrician" },
    { name: "General Physician" },
  ];

  await Specialization.deleteMany({});
  await Specialization.insertMany(specializations);

  console.log("✅ Specializations seeded");
  process.exit();
};

seedSpecializations();
