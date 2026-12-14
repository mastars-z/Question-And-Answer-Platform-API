
import prisma from "../config/prisma.js";
import cloudinary from "../config/cloudinary.js";
import { Readable } from "node:stream";

// Get the currently authenticated user's profile
const getMyProfile = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        bio: true,
        profileImage: true,
        role: true,
        createdAt: true,
        reputation: true,
        isEmailVerified: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      data: {
        user,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
// Update the authenticated user's profile
const updateMyProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { fullName, bio } = req.body;

    const updatedUser = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        ...(fullName !== undefined && { fullName }),
        ...(bio !== undefined && { bio }),
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        bio: true,
        profileImage: true,
        role: true,
        createdAt: true,
        reputation: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: {
        user: updatedUser,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


 // Upload the authenticated user's profile picture
const uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image to upload",
      });
    }

    // Upload the image buffer to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "knowledgehub/profile-images",
          resource_type: "image",
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      Readable.from(req.file.buffer).pipe(uploadStream);
    });

    // Save the image URL in the user's profile
    const updatedUser = await prisma.user.update({
      where: {
        id: req.user.userId,
      },
      data: {
        profileImage: uploadResult.secure_url,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        profileImage: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Profile picture uploaded successfully",
      data: {
        user: updatedUser,
      },
    });
  } catch (error) {
    console.error("Profile image upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload profile picture",
    });
  }
};


export {
  getMyProfile,
  updateMyProfile,
  uploadProfileImage,
};
