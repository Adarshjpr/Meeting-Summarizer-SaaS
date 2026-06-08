
const express = require('express')
const router  = express.Router() 

const transcribeAudio = require('../controllers/Transcribe')

router.post("/transcribe" , transcribeAudio)

module.exports = router;