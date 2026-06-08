const express = require("express");
const connectDB = require("./config/db");
const multer = require("multer");
// const upload = multer({ dest: "uploads/" });

const app = express();
const dotenv = require("dotenv");
const port = 3008;

const authRoute = require("./routes/authRoutes");
const protectRouted = require("./middleware/authMiddleware");
   const upload = require('./middleware/uploadMiddleware')
const transcribeRoute = require("./routes/transcribeRoutes");

// Middleware to parse JSON (useful for POST requests)
app.use(express.json());

dotenv.config();
connectDB();
// Basic Route
app.get("/", (req, res) => {
  res.send("Hello World!");
});
app.use("/user", authRoute);

app.get("/profile", protectRouted, (req, res) => {
  res.json({
    success: true,
    message: "Protected profile accessed",
    user: req.user,
  });
});

// real 

app.use("/api", transcribeRoute);



// =======   TEST  ======
app.post('/upload' , upload.single('image') , (req, res)=>{
console.log(req.file)
})

// Start Server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
