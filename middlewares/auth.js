import { User } from "../models/userSchema.js";
import { catchAsyncErrors } from "./catchAsyncErrors.js";
import ErrorHandler from "./error.js";
import jwt from "jsonwebtoken";

// export const isAuthenticated = catchAsyncErrors(async (req, res, next) => {
//   // Extract the token from cookies
//   const { token } = req.cookies;

//   // If no token is provided, return an authentication error
//   if (!token) {
//     return next(new ErrorHandler("User not Authenticated!", 400));
//   }

//   try {
//     // Verify the token
//     const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    
//     // Find the user using the decoded ID and attach to request
//     req.user = await User.findById(decoded.id);

//     // If user does not exist, return an error
//     if (!req.user) {
//       return next(new ErrorHandler("User not found", 404));
//     }

//     next(); // Proceed to the next middleware
//   } catch (error) {
//     // If token is invalid or expired, handle error
//     return next(new ErrorHandler("Invalid or expired token", 401));
//   }
// });

export const isAuthenticated = catchAsyncErrors(async (req, res, next) => {
  let token;
  
	// Determine the token source (header or cookie)
	if (req.headers.client === 'not-browser') {
	  // If it's not a browser, get token from headers
	  token = req.headers.authorization;
	} else {
	  // If it's a browser client, get the token from cookies
	  token = req.cookies['Authorization'];
	}
  
	// console.log("Cookies: Sushank", req.cookies);
	// console.log("Headers: Sushank", req.headers);
	// console.log("Authorization: Sushank", req.cookies.Authorization);


	// If no token is found, return unauthorized response
	if (!token) {
	  return res.status(403).json({ success: false, message: 'Unauthorized: No token provided' });
	}
  
	try {
	  // For header-based tokens, ensure it's in the "Bearer <token>" format
	  const userToken = token.startsWith('Bearer ') ? token.split(' ')[1] : token;
  
	  // Verify the token using the secret
	  const jwtVerified = jwt.verify(userToken, process.env.TOKEN_SECRET);
  
	  if (jwtVerified) {
		req.user = jwtVerified; // Attach the verified token payload (doctor data) to the request
		next(); // Call the next middleware
	  } else {
		throw new Error('Token verification failed');
	  }
	} catch (error) {
	  console.error('Token error:', error.message);
	  return res.status(403).json({ success: false, message: 'Invalid or expired token' });
	}
});

