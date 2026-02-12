const crypto = require("crypto");
const bcrypt = require("bcrypt");
const PasswordResetService = require("../services/passwordReset");
const User = require('../models/users');
const UserService = require('../services/users'); 
const EmailService = require('../services/email');
const APIError = require('../utils/APIError');
const { uploadImage, deleteImage, getImageUrl } = require("../services/imageKit");

const sharp = require("sharp");

const signUp = async (req, res) => {
    const user = await UserService.signUp(req.body);
    await EmailService.sendWelcomeEmail(user);

    res.status(201).json({
        message: "User created successfully",
        data: user
    });
}

const signIn = async (req, res) => {
    const data = await UserService.signIn(req.body);
    res.status(200).json({ message: "User signed in successfully", data })
}
const getAllUsers = async (req, res) => {
    const { users, pagenation } = await UserService.getAllUsers(req.query);

    res.status(200).json({ message: "Users fetched successfully", data: users, pagenation })
}

const getUserById = async (req, res) => {
    const { id } = req.params;
    const user = await UserService.getUserById(id);
    if (!user) {
        throw new APIError("User not found", 404);
    }
    res.status(200).json({ message: "User fetched successfully", data: user })
}

const updateUserById = async (req, res) => {
    const { id } = req.params;
    const { name, email, age } = req.body;

    const updatedUser = await UserService.updateUserById(id, { name, email, age });
    if (!updatedUser) {
        throw new APIError("User not found", 404);
    }
    res.status(200).json({ message: "User updated successfully", data: updatedUser })
}

const deleteUserById = async (req, res) => {
    const { id } = req.params;
    const deletedUser = await UserService.deleteUserById(id);
    if (!deletedUser) {
        throw new APIError("User not found", 404);
    }
    res.status(200).json({ message: "User deleted successfully" })
}


const forgotPassword = async (req, res) => {
  const { email } = req.body;
  const user = await UserService.getUserByEmail(email);
  if (!user) return res.status(404).json({ message: "User not found" });

  const token = PasswordResetService.generateResetToken();
  await PasswordResetService.saveResetToken(user._id, token);

  const resetLink = `${process.env.FRONTEND_URL}/reset-password.html?token=${token}`;
  await EmailService.sendPasswordResetEmail(user, token);

  res.status(200).json({ message: "Password reset email sent" });
};


const resetPassword = async (req, res) => {
  try {
    const { newPassword, repeatPassword } = req.body;
    const token = req.query.token;

    if (!token) {
      throw new APIError("Token is required", 400);
    }

    if (!newPassword || !repeatPassword) {
      throw new APIError("Both passwords are required", 400);
    }

    if (newPassword !== repeatPassword) {
      throw new APIError("Passwords do not match", 400);
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    });

    if (!user) {
      throw new APIError("Invalid or expired token", 400);
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    await user.save();

    await EmailService.sendPasswordResetConfirmation(user);

    res.status(200).json({ message: "Password reset successfully" });
  } catch (err) {
    console.error(err);
    if (err instanceof APIError) {
      res.status(err.statusCode).json({ message: err.message });
    } else {
      res.status(500).json({ message: "Internal server error" });
    }
  }
};


const changePassword = async (req, res) => {
  const user = req.user;
  const { currentPassword, newPassword, repeatPassword } = req.body;

  if (newPassword !== repeatPassword) return res.status(400).json({ message: "Passwords do not match" });

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) return res.status(400).json({ message: "Current password incorrect" });

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();

  res.status(200).json({ message: "Password changed successfully" });
};
const uploadProfilePicture = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });

  const user = await User.findById(req.user.userId);

  if (user.profilePicture?.fileId) {
    await deleteImage(user.profilePicture.fileId);
  }

  // ضغط الصورة قبل الرفع
  const compressedBuffer = await sharp(req.file.buffer)
    .resize(500, 500, { fit: "inside" })
    .webp({ quality: 80 })
    .toBuffer();

  const result = await uploadImage(
    { ...req.file, buffer: compressedBuffer },
    "profiles",
    `user_${req.user.userId}_${Date.now()}`
  );

  // thumbnail باستخدام ImageKit transformations
  const uploadedImage = {
    full: result.url,
    thumb: getImageUrl({
    path: result.filePath,
    transformations: [{ width: 150, height: 150, crop: "maintain_ratio" }]
    }),
    fileId: result.fileId,
    filePath: result.filePath
  };

  user.profilePicture = uploadedImage;
  await user.save();

  res.status(200).json({
    message: "Profile picture uploaded successfully",
    profilePicture: user.profilePicture
  });
};


const deleteProfilePicture = async (req, res) => {
  const user = await User.findById(req.user.userId);

  if (!user.profilePicture?.fileId) return res.status(404).json({ message: "No profile picture to delete" });

  await deleteImage(user.profilePicture.fileId);

  user.profilePicture = undefined;
  await user.save();

  res.status(200).json({ message: "Profile picture deleted successfully" });
};

module.exports = { signUp, signIn, getAllUsers, getUserById, updateUserById, deleteUserById, forgotPassword, resetPassword,changePassword,uploadProfilePicture,deleteProfilePicture };