
import jwt from "jsonwebtoken";
import { prisma } from "../config/database.js";

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Access token is required",
    });
  }

  const token = authHeader.split(" ")[1];

  let decoded;

  // Verify the access token.
  try {
    decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    if (!decoded.userId || !Number.isInteger(decoded.userId)) {
      return res.status(401).json({
        success: false,
        message: "Invalid access token",
      });
    }
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }

  // Check the user's current account status.
  try {
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        role: true,
        isBlocked: true,
        isEmailVerified: true,
      },
    });

    if (
      !user ||
      user.isBlocked ||
      !user.isEmailVerified ||
      user.role === "DELETED"
    ) {
      return res.status(401).json({
        success: false,
        message: "Your account has been blocked or is unavailable.",
      });
    }

    // Use current database information, not stale JWT role data.
    req.user = {
      userId: user.id,
      role: user.role,
    };

    return next();
  } catch (error) {
    return next(error);
  }
};

export default authenticate;
