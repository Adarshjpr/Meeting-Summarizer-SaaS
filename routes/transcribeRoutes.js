
const express = require('express')
const router  = express.Router() 

const transcribeAudio = require('../controllers/Transcribe')
const protected = require('../middleware/authMiddleware')
const Transcription = require("../model/transcription");
router.post("/transcribe" , protected,  transcribeAudio)
// ✅ User apni saari transcriptions dekhe
router.get("/my-transcriptions", protected, async (req, res) => {
  try {
    // .populate("userId") — sirf _id ki jagah poora User document laata hai
    const records = await Transcription.find({ userId: req.user.id })
      .populate("userId", "name email")  // sirf name aur email chahiye
      .sort({ createdAt: -1 });           // latest pehle

    res.status(200).json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});
module.exports = router;



/*

// Bina populate ke:
const records = await Transcription.find({ userId: req.user.id });
// Result: { userId: ObjectId("abc123"), transcript: "Hello..." }
//         userId sirf ek ID hai — koi naam nahi

// Populate ke saath:
const records = await Transcription.find({ userId: req.user.id })
  .populate("userId", "name email");
// Result: { userId: { _id: "abc123", name: "Ravi", email: "ravi@gmail.com" }, transcript: "Hello..." }
//         userId ab poora User object hai ✅
*/