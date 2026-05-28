const express = require('express');
const connectDB = require('./config/db');
const app = express();
const dotenv = require("dotenv");
const port = 3008;

const  authRoute = require('./routes/authRoutes')
const protectRouted = require("./middleware/authMiddleware")
// Middleware to parse JSON (useful for POST requests)
app.use(express.json());

dotenv.config()
connectDB()
// Basic Route
app.get('/', (req, res) => {
  res.send('Hello World!');
});
app.use("/user" ,authRoute)

app
.get(
   "/profile",
   protectRouted,
   (req, res) => {

      res.json({
         success: true,
         message: "Protected profile accessed",
         user: req.user
      });

});

// Start Server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
