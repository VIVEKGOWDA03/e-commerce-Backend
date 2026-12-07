const jwt = require("jsonwebtoken");

//auth middleware

// const authMiddleware = async (req, res, next) => {
//   // Use req.cookies instead of req.cookie
//   const token = req.cookies.token;

//   if (!token)
//     return res.status(401).json({
//       success: false,
//       message: "Unauthorized User!",
//     });

//   try {
//     // Verify the token using jwt
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     req.user = decoded; // Attach user data to the request
//     next(); // Continue to the next middleware or route handler
//   } catch (error) {
//     // If token verification fails
//     res.status(401).json({
//       success: false,
//       message: "Unauthorized User!",
//     });
//   }
// };
const authMiddleware = async (req, res, next) => {
  // Use req.cookies instead of req.cookie
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token)
    return res.status(401).json({
      success: false,
      message: "Unauthorized User!",
    });

  try {
    // Verify the token using jwt
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Attach user data to the request
    next(); // Continue to the next middleware or route handler
  } catch (error) {
    // If token verification fails
    res.status(401).json({
      success: false,
      message: "Unauthorized User!",
    });
  }
};

module.exports = { authMiddleware };
