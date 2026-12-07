const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../../models/User");

// Register User
const registerUser = async (req, res) => {
  const { userName, email, password } = req.body;
  // (Removed: console.log("req.body", req.body). It printed the plaintext
  // password into the server logs, where anyone with log access could read it.)

  // Validate input
  if (!userName || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "All fields are required",
    });
  }

  try {
    // Check if user already exists by email or userName
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email or username already exists",
      });
    }

    // Hash password and create a new user
    const hashPassword = await bcrypt.hash(password, 12);
    const newUser = new User({
      userName,
      email,
      password: hashPassword,
    });

    // Save user to the database
    const user = await newUser.save();
    // (Removed: console.log(user), which logged the password hash.)

    // Return success response. Send back ONLY what the client needs. The old
    // code returned the whole document, including the bcrypt password hash and
    // internal fields like __v. Hashes should never leave the server: they can
    // be cracked offline. Listing fields explicitly (an allow-list) is safer
    // than deleting the bad ones, because a field added to the model later
    // stays private by default.
    res.status(201).json({
      success: true,
      message: "Registration Successful",
      data: {
        id: user._id,
        userName: user.userName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (e) {
    console.error("Error during registration:", e);
    res.status(500).json({
      success: false,
      message: "Some error occurred during registration",
    });
  }
};

// Login User
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const checkUser = await User.findOne({ email });
    if (!checkUser) {
      return res.json({
        success: false,
        message: "User doesn't exist! Please register first.",
      });
    }

    const checkPasswordMatch = await bcrypt.compare(
      password,
      checkUser.password,
    );
    if (!checkPasswordMatch) {
      return res.json({
        success: false,
        message: "Incorrect Password",
      });
    }

    const token = jwt.sign(
      {
        id: checkUser._id,
        role: checkUser.role,
        email: checkUser.email,
        userName: checkUser.userName,
      },
      process.env.JWT_SECRET,
      { expiresIn: "60m" },
    );

    // res.cookie("token", token, { httpOnly: true, secure: true }).json({
    //   success: true,
    //   message: "Logged In Successfully",
    //   user: {
    //     email: checkUser.email,
    //     role: checkUser.role,
    //     id: checkUser._id,
    //     userName: checkUser.userName,
    //   },
    // });
    res.status(200).json({
      success: true,
      message: "logged in successfully",
      token,
      user: {
        email: checkUser.email,
        role: checkUser.role,
        id: checkUser._id,
        userName: checkUser.userName,
      },
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({
      success: false,
      message: "Some error occurred during login",
    });
  }
};

// logout
const logoutUser = (req, res) => {
  res.clearCookie("token").json({
    success: true,
    message: "logged out",
  });
};
module.exports = { registerUser, loginUser, logoutUser };
