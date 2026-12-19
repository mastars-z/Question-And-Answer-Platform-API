
import jwt from "jsonwebtoken";

const authenticate = (req, res, next) => {
  try {
    // Get the access token from the Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access token is required",
      });
    }

    const token = authHeader.split(" ")[1];

    // Verify the access token
    const decoded = jwt.verify(
      token,
      process.env.ACCESS_TOKEN_SECRET
    );

    if (!decoded.userId || !Number.isInteger(decoded.userId)) {
      return res.status(401).json({
        success: false,
        message: "Invalid access token",
      });
    }

    // Attach authenticated user information to the request
    req.user = {
      userId: decoded.userId,
      role: decoded.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }
};

export default authenticate;
