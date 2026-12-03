const mongoose = require("mongoose");

const teamRequestSchema = new mongoose.Schema(
  {
    fromUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    toUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
    token: {
      type: String,
      required: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  }
);

teamRequestSchema.index({ fromUser: 1, toUser: 1, status: 1 });
teamRequestSchema.index({ toUser: 1, status: 1 });

module.exports =
  mongoose.models.TeamRequest ||
  mongoose.model("TeamRequest", teamRequestSchema);
