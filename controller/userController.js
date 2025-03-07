import { v2 as cloudinary } from "cloudinary";
import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import { User } from "../models/userSchema.js";
import ErrorHandler from "../middlewares/error.js";
import { generateToken } from "../utils/jwtToken.js";
import crypto from "crypto";
import { sendEmail } from "../utils/sendEmail.js";
import jwt from "jsonwebtoken";

export const register = catchAsyncErrors(async (req, res, next) => {
  const existingUser = await User.findOne();
  if (existingUser) {
    return next(new ErrorHandler("Only one user can register", 400));
  }
  if (!req.files || Object.keys(req.files).length === 0) {
    return next(new ErrorHandler("Avatar Required! bhushan backend ", 400));
  }
  const { avatar, resume } = req.files;


  console.log("this is body bhushan ",req.body);
  //POSTING AVATAR
  const cloudinaryResponseForAvatar = await cloudinary.uploader.upload(
    avatar.tempFilePath,
    { folder: "PORTFOLIO AVATAR" }
  );
  if (!cloudinaryResponseForAvatar || cloudinaryResponseForAvatar.error) {
    console.error(
      "Cloudinary Error:",
      cloudinaryResponseForAvatar.error || "Unknown Cloudinary error"
    );
    return next(new ErrorHandler("Failed to upload avatar to Cloudinary", 500));
  }

  //POSTING RESUME
  const cloudinaryResponseForResume = await cloudinary.uploader.upload(
    resume.tempFilePath,
    { folder: "PORTFOLIO RESUME" }
  );
  if (!cloudinaryResponseForResume || cloudinaryResponseForResume.error) {
    console.error(
      "Cloudinary Error:",
      cloudinaryResponseForResume.error || "Unknown Cloudinary error"
    );
    return next(new ErrorHandler("Failed to upload resume to Cloudinary", 500));
  }

  const {
    fullName,
    email,
    phone,
    aboutMe,
    password,
    portfolioURL,
    githubURL,
    instagramURL,
    twitterURL,
    facebookURL,
    linkedInURL,
  } = req.body;


  // if ( !fullName||
  //   !email||
  //   !phone||
  //   !aboutMe||
  //   !password||
  //   // !portfolioURL||
  //   // !githubURL||
  //   // !instagramURL||
  //   // !twitterURL||
  //   // !facebookURL||
  //   !linkedInURL){
  //     return next(new ErrorHandler("please fill all the form", 500));
  // }
  const user = await User.create({
    fullName,
    email,
    phone,
    aboutMe,
    password,
    portfolioURL,
    githubURL,
    instagramURL,
    twitterURL,
    facebookURL,
    linkedInURL,
    avatar: {
      public_id: cloudinaryResponseForAvatar.public_id, // Set your cloudinary public_id here
      url: cloudinaryResponseForAvatar.secure_url, // Set your cloudinary secure_url here
    },
    resume: {
      public_id: cloudinaryResponseForResume.public_id, // Set your cloudinary public_id here
      url: cloudinaryResponseForResume.secure_url, // Set your cloudinary secure_url here
    },
  });
  generateToken(user, "Registered!", 201, res);
});

export const login = catchAsyncErrors(async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return next(new ErrorHandler("Provide Email And Password!", 400));
  }
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    return next(new ErrorHandler("Invalid Email Or Password!", 404));
  }
  const isPasswordMatched = await user.comparePassword(password);
  if (!isPasswordMatched) {
    return next(new ErrorHandler("Invalid Email Or Password", 401));
  }
  // generateToken(user, "Login Successfully!", 200, res);
  const token = jwt.sign(
    { id: user._id },
    process.env.TOKEN_SECRET,
    { expiresIn: process.env.TOKEN_EXPIRE }
  );
  
  res
    .cookie("Authorization", "Bearer " + token, {
      // expires: new Date(Date.now() + 8 * 3600000), // 8 hours
      maxAge: 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: true,  // Always true since Render/Netlify use HTTPS
      sameSite: 'None',  // Required for cross-origin cookies
      path: '/',  // Ensure cookie is available on all paths
      // domain:'bhushan-dashbord.netlify.app',
    })
    .json({
      success: true,
      token,
      message: "Logged in successfully",
      user,
    });
});

export const logout = catchAsyncErrors(async (req, res, next) => {
  res
  .clearCookie("Authorization")
  .status(200)
  .json({ success: true, message: "Logged out successfully " });
});

export const getUser = catchAsyncErrors(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  console.log(user,"this is my data bhushan");
  res.status(200).json({
    success: true,
    user,
  });
});

export const updateProfile = catchAsyncErrors(async (req, res, next) => {
  const newUserData = {
    fullName: req.body.fullName,
    email: req.body.email,
    phone: req.body.phone,
    aboutMe: req.body.aboutMe,
    githubURL: req.body.githubURL,
    instagramURL: req.body.instagramURL,
    portfolioURL: req.body.portfolioURL,
    facebookURL: req.body.facebookURL,
    twitterURL: req.body.twitterURL,
    linkedInURL: req.body.linkedInURL,
  };
  if (req.files && req.files.avatar) {
    const avatar = req.files.avatar;
    const user = await User.findById(req.user.id);
    const profileImageId = user.avatar.public_id;
    await cloudinary.uploader.destroy(profileImageId);
    const newProfileImage = await cloudinary.uploader.upload(
      avatar.tempFilePath,
      {
        folder: "PORTFOLIO AVATAR",
      }
    );
    newUserData.avatar = {
      public_id: newProfileImage.public_id,
      url: newProfileImage.secure_url,
    };
  }

  if (req.files && req.files.resume) {
    const resume = req.files.resume;
    const user = await User.findById(req.user.id);
    const resumeFileId = user.resume.public_id;
    if (resumeFileId) {
      await cloudinary.uploader.destroy(resumeFileId);
    }
    const newResume = await cloudinary.uploader.upload(resume.tempFilePath, {
      folder: "PORTFOLIO RESUME",
    });
    newUserData.resume = {
      public_id: newResume.public_id,
      url: newResume.secure_url,
    };
  }

  const user = await User.findByIdAndUpdate(req.user.id, newUserData, {
    new: true,
    runValidators: true,
    useFindAndModify: false,
  });
  res.status(200).json({
    success: true,
    message: "Profile Updated!",
    user,
  });
});

export const updatePassword = catchAsyncErrors(async (req, res, next) => {
  const { currentPassword, newPassword, confirmNewPassword } = req.body;
  const user = await User.findById(req.user.id).select("+password");
  if (!currentPassword || !newPassword || !confirmNewPassword) {
    return next(new ErrorHandler("Please Fill All Fields.", 400));
  }
  const isPasswordMatched = await user.comparePassword(currentPassword);
  if (!isPasswordMatched) {
    return next(new ErrorHandler("Incorrect Current Password!"));
  }
  if (newPassword !== confirmNewPassword) {
    return next(
      new ErrorHandler("New Password And Confirm New Password Do Not Match!")
    );
  }
  user.password = newPassword;
  await user.save();
  res.status(200).json({
    success: true,
    message: "Password Updated!",
  });
});

export const getUserForPortfolio = catchAsyncErrors(async (req, res, next) => {
  // const id = await User.findById(req.user.id);
  const user = await User.findOne();
  res.status(200).json({
    success: true,
    user,
  });
});

// FORGOT PASSWORD - Request OTP
// FORGOT PASSWORD - Request OTP
export const forgotPassword = catchAsyncErrors(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });

  if (!user) {
    return next(new ErrorHandler("User Not Found!", 404));
  }

  // Generate OTP
  const resetOTP = user.generateResetPasswordOTP();

  await user.save({ validateBeforeSave: false });

  // Updated email message with OTP (plain text and HTML)
  const plainTextMessage = `
Your One-Time Password (OTP) for Password Reset

Hello,

Your OTP for resetting your password is: ${resetOTP}

This OTP is valid for 15 minutes. Please use it soon to secure your account.

If you didn’t request this password reset, you can safely ignore this email.

Best regards,
The Personal Portfolio Dashboard Team
  `;

  const htmlMessage = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; color: #333; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 20px auto; padding: 20px; background-color: #f9f9f9; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.1); }
    .header { background-color: #4CAF50; color: white; padding: 15px; text-align: center; border-radius: 8px 8px 0 0; }
    .otp { font-size: 28px; font-weight: bold; color: #E91E63; text-align: center; margin: 20px 0; }
    .warning { color: #FF5722; font-style: italic; }
    .footer { font-size: 12px; color: #777; text-align: center; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>Password Reset OTP</h2>
    </div>
    <p>Hello,</p>
    <p>We’ve generated a one-time password (OTP) to help you reset your Personal Portfolio Dashboard account:</p>
    <div class="otp">${resetOTP}</div>
    <p>This OTP is valid for <strong>15 minutes</strong>. Act quickly to secure your account!</p>
    <p class="warning">Didn’t request this? No worries—just ignore this email.</p>
    <div class="footer">
      <p>Best regards,<br>The Personal Portfolio Dashboard Team</p>
    </div>
  </div>
</body>
</html>
  `;

  const message = {
    text: plainTextMessage,
    html: htmlMessage,
  };

  try {
    await sendEmail({
      email: user.email,
      subject: `Personal Portfolio Dashboard Password Recovery OTP`,
      message,
    });

    res.status(201).json({
      success: true,
      message: `OTP sent to ${user.email} successfully`,
    });
  } catch (error) {
    user.resetPasswordOTP = undefined;
    user.resetPasswordOTPExpire = undefined;

    await user.save({ validateBeforeSave: false });

    return next(new ErrorHandler(error.message, 500));
  }
});

// VERIFY OTP AND RESET PASSWORD
export const verifyOTPAndResetPassword = catchAsyncErrors(async (req, res, next) => {
  // Get OTP from request
  const { otp, newPassword, confirmPassword } = req.body;
  
  if (!otp || !newPassword || !confirmPassword) {
    return next(new ErrorHandler("Please provide OTP, new password and confirm password", 400));
  }
  
  // Hash the provided OTP to match with stored hash
  const hashedOTP = crypto
    .createHash("sha256")
    .update(otp)
    .digest("hex");
  
  // Find user with this OTP and valid expiry
  const user = await User.findOne({
    resetPasswordOTP: hashedOTP,
    resetPasswordOTPExpire: { $gt: Date.now() },
  });
  
  if (!user) {
    return next(new ErrorHandler("Invalid OTP or OTP has expired", 400));
  }
  
  // Check if passwords match
  if (newPassword !== confirmPassword) {
    return next(new ErrorHandler("Password & Confirm Password do not match", 400));
  }
  
  // Update password
  user.password = newPassword;
  
  // Clear OTP fields
  user.resetPasswordOTP = undefined;
  user.resetPasswordOTPExpire = undefined;
  
  await user.save();
  
  // Log the user in (optional)
  generateToken(user, "Password reset successful", 200, res);
});

// RESEND OTP (Optional additional endpoint)
export const resendOTP = catchAsyncErrors(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });
  
  if (!user) {
    return next(new ErrorHandler("User Not Found!", 404));
  }
  
  // Generate new OTP
  const resetOTP = user.generateResetPasswordOTP();
  
  await user.save({ validateBeforeSave: false });
   // Updated email message with OTP (plain text and HTML)
  const plainTextMessage = `
Your One-Time Password (OTP) for Password Reset

Hello,

Your OTP for resetting your password is: ${resetOTP}

This OTP is valid for 15 minutes. Please use it soon to secure your account.

If you didn’t request this password reset, you can safely ignore this email.

Best regards,
The Personal Portfolio Dashboard Team
  `;

  const htmlMessage = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; color: #333; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 20px auto; padding: 20px; background-color: #f9f9f9; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.1); }
    .header { background-color: #4CAF50; color: white; padding: 15px; text-align: center; border-radius: 8px 8px 0 0; }
    .otp { font-size: 28px; font-weight: bold; color: #E91E63; text-align: center; margin: 20px 0; }
    .warning { color: #FF5722; font-style: italic; }
    .footer { font-size: 12px; color: #777; text-align: center; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>Password Reset OTP</h2>
    </div>
    <p>Hello,</p>
    <p>We’ve generated a one-time password (OTP) to help you reset your Personal Portfolio Dashboard account:</p>
    <div class="otp">${resetOTP}</div>
    <p>This OTP is valid for <strong>15 minutes</strong>. Act quickly to secure your account!</p>
    <p class="warning">Didn’t request this? No worries—just ignore this email.</p>
    <div class="footer">
      <p>Best regards,<br>The Personal Portfolio Dashboard Team</p>
    </div>
  </div>
</body>
</html>
  `;

  const message = {
    text: plainTextMessage,
    html: htmlMessage,
  };

  try {
    await sendEmail({
      email: user.email,
      subject: `Personal Portfolio Dashboard Password Recovery OTP`,
      message,
    });
    res.status(201).json({
      success: true,
      message: `New OTP sent to ${user.email} successfully`,
    });
  } catch (error) {
    user.resetPasswordOTP = undefined;
    user.resetPasswordOTPExpire = undefined;
    
    await user.save({ validateBeforeSave: false });
    
    return next(new ErrorHandler(error.message, 500));
  }
});
