const jwt = require("jsonwebtoken");

/**
 * AUTHENTICATION: "who are you?"
 *
 * Reads the JWT from the `Authorization: Bearer <token>` header, verifies it
 * was signed by us (JWT_SECRET) and hasn't expired, then stores the decoded
 * payload on `req.user` so later middleware/controllers can trust it.
 *
 * Fails with 401 Unauthorized when there is no valid token.
 */
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  // Expected format: "Bearer eyJhbGciOi..."
  const [scheme, token] = authHeader ? authHeader.split(" ") : [];

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized User!",
    });
  }

  try {
    // Throws if the signature is wrong, the token is malformed, or it expired.
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role, email, userName, iat, exp }
    next(); // hand over to the next middleware / controller
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized User!",
    });
  }
};

/**
 * AUTHORIZATION: "are you allowed to do this?"
 *
 * `authorize("admin")` returns a middleware that only lets users whose role is
 * in the list continue. It is a function that RETURNS a function (a closure),
 * so each route can capture its own list of allowed roles:
 *
 *   router.post("/add", authMiddleware, authorize("admin"), addProduct);
 *
 * It must run AFTER authMiddleware, because it reads `req.user`.
 * Fails with 403 Forbidden: we know who you are, but you may not do this.
 */
const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: you don't have permission to do this",
      });
    }
    next();
  };

module.exports = { authMiddleware, authorize };
