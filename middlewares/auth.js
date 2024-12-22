import { User } from "../models/userSchema.js";
import { catchAsyncErrors } from "./catchAsyncErrors.js";
import ErrorHandler from "./error.js";
import jwt from "jsonwebtoken";

export const isAuthenticated = catchAsyncErrors(async (req, res, next) => {
  // Extract the token from cookies
  const { token } = req.cookies;

  // If no token is provided, return an authentication error
  if (!token) {
    return next(new ErrorHandler("User not Authenticated!", 400));
  }

  try {
    // Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    
    // Find the user using the decoded ID and attach to request
    req.user = await User.findById(decoded.id);

    // If user does not exist, return an error
    if (!req.user) {
      return next(new ErrorHandler("User not found", 404));
    }

    next(); // Proceed to the next middleware
  } catch (error) {
    // If token is invalid or expired, handle error
    return next(new ErrorHandler("Invalid or expired token", 401));
  }
});
