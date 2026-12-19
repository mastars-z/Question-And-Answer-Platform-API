import crypto from "crypto"
import bcrypt from "bcrypt";
import prisma from "../config/prisma.js";
import { sendNotification } from "../services/notificationService.js";
import {config} from "../config/index.js"
import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/token.js";
import jwt from "jsonwebtoken";


// Register a new user
const register = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const verificationToken = crypto.randomBytes(32).toString("hex")
    const hashedToken = crypto.createHash("sha256").update(verificationToken).digest("hex")
    const verificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        password: hashedPassword,
        emailVerificationToken: hashedToken,
        emailVerificationExpiry: verificationExpiry,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        isEmailVerified: true,
        createdAt: true,
      },
    });
    
    await prisma.user.update({
      where: {id: user.id},
      data: {
        emailVerificationToken: hashedToken,
        emailVerificationExpiry: verificationExpiry
      }
    })
    const verificationLink = `${config.apiUrl}/api/v1/auth/verify-email?token=${verificationToken}`
    await sendNotification(user.email, "Verify your KnowledgeHub account", 
                                      `Hello ${user.fullName}, please verify your email using this link: 
                                      ${verificationLink}
                                      This link expires in 24 hours.
                                      If you did not create this account, please ignore this email.
                                      `)
    return res.status(201).json({
      success: true,
      message: "Registration successful. Please check your email to verify your account.",
      data: { user },
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Login an existing user
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find the user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Check whether the account is blocked or deleted
    if (user.isBlocked || user.role === "DELETED") {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked or unavailable.",
      });
    }

    // Compare the submitted password with the hashed password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }
    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        error: "Please verify your email before logging in.",
      });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Calculate refresh token expiration
    const decodedRefreshToken = jwt.decode(refreshToken);

    // Save refresh token in the database
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(decodedRefreshToken.exp * 1000),
      },
    });

    // Store refresh token in an HttpOnly cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/v1/auth",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        accessToken,
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
        },
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// Refresh the access token
const refreshAccessToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is required",
      });
    }

    // Verify the refresh token
    const decoded = jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    // Find the refresh token in the database
    const storedToken = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
    });

    if (
      !storedToken ||
      storedToken.revokedAt ||
      storedToken.expiresAt <= new Date()
    ) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is invalid or expired",
      });
    }

    // Find the associated user
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user || user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Account is unavailable",
      });
    }

    // Generate new tokens
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    const decodedNewRefreshToken = jwt.decode(newRefreshToken);

    // Rotate the refresh token in the database
    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: {
        token: newRefreshToken,
        expiresAt: new Date(decodedNewRefreshToken.exp * 1000),
      },
    });

    // Update the refresh token cookie
    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/v1/auth",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Access token refreshed successfully",
      data: {
        accessToken: newAccessToken,
      },
    });
  } catch (error) {
    console.error("Refresh token error:", error);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired refresh token",
    });
  }
};


// Logout the user
const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      // Revoke the refresh token in the database
      await prisma.refreshToken.updateMany({
        where: {
          token: refreshToken,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      });
    }

    // Clear the refresh token cookie
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/v1/auth",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("Logout error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export async function verifyEmail(req, res) {
  const { token } = req.query;

  if (typeof token !== "string" || !token) {
    return res.status(400).json({
      success: false,
      error: "Verification token is required.",
    });
  }

  const hashedToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const user = await prisma.user.findUnique({
    where: { emailVerificationToken: hashedToken },
  });

  if (!user) {
    return res.status(400).json({
      success: false,
      error: "Invalid verification token.",
    });
  }

  if (!user.emailVerificationExpiry || user.emailVerificationExpiry < new Date()) {
    return res.status(400).json({
      success: false,
      error: "Verification token has expired.",
    });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      isEmailVerified: true,
      emailVerificationToken: null,
      emailVerificationExpiry: null,
    },
  });

  return res.status(200).json({
    success: true,
    message: "Email verified successfully. You can now log in.",
  });
}


export {
  register,
  login,
  refreshAccessToken,
  logout,
};