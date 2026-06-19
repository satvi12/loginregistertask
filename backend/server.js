const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");
const User = require("./User");

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/userdb")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

app.get("/", (req, res) => {
    res.send("Server Running");
});

app.post("/register", async (req, res) => {

  try {

    const { fullName, email, mobile, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      fullName,
      email,
      mobile,
      password: hashedPassword
    });

    await user.save();

    res.status(201).json({
      message: "Registration Successful"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});
app.post("/login", async (req, res) => {
  console.log("LOGIN HIT");
  
  try {
    console.log("Login request received");
    console.log(req.body);

    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Invalid Credentials"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid Credentials"
      });
    }

    return res.status(200).json({
      message: "Login Successful"
    });

  } catch (err) {
    console.log("LOGIN ERROR:", err);

    return res.status(500).json({
      message: err.message
    });
  }
});

app.listen(5000,() => {
  console.log("Server running on port 5000");
});