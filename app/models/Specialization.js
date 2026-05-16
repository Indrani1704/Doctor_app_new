const mongoose = require("mongoose");
const slugify = require("slugify");

const specializationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  slug: {
    type: String,
    unique: true
  }
});

// Pre-save middleware to generate slug
specializationSchema.pre("save", function(next) {
  if (!this.slug) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

module.exports = mongoose.model("Specialization", specializationSchema);
