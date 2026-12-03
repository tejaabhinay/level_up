const mongoose = require("mongoose");
const { AVAILABILITY } = require("../utils/validate");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Never sent to the client: excluded from queries unless asked for.
    passwordHash: {
      type: String,
      select: false,
    },

    // Availability cluster (hackathon, project, research, quiz)
    availability: {
      type: String,
      required: true,
      enum: AVAILABILITY,
    },

    // Skills the user already has
    skills: {
      type: [String],
      required: true,
    },

    // Skills the user is looking for in teammates
    lookingFor: {
      type: [String],
      required: true,
    },

    // Portfolio / profile links
    portfolio: {
      github: { type: String },
      linkedin: { type: String },
      codingProfile: { type: String },
      leetcode: { type: String },
      website: { type: String },
    },
  },
  {
    timestamps: true, // adds createdAt, updatedAt
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Indexes must be declared before the model is compiled, or they are ignored.
userSchema.index({ availability: 1, skills: 1 });
userSchema.index({ availability: 1, lookingFor: 1 });

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
