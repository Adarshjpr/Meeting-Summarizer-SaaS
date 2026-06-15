const mongoose = require("mongoose");

const transcriptionSchema = mongoose.Schema({
  // Reference — User model ka _id store hoga yahan
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",          // "user" model ka naam (jo tumne User model mein diya)
    required: true,
  },
  transcript: {
    type: String,
    required: true,
  },
  fileName: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Transcription", transcriptionSchema);