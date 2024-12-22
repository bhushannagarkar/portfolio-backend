export const generateToken = (user, message, statusCode, res) => {
  const token = user.generateJsonWebToken();
  
  // Cookie options with enhanced security settings
  const cookieOptions = {
    expires: new Date(Date.now() + 8 * 3600000), // 8 hours
    httpOnly: true, // Always set to true for JWT cookies
    secure: true,   // Always use secure in modern applications
    sameSite: 'None',
    path: '/',      // Ensure cookie is available across your domain
  };

  // In development, we might need to adjust some settings
  if (process.env.NODE_ENV === 'development') {
    cookieOptions.secure = false; // Allow HTTP in development
  }

  res
    .status(statusCode)
    .cookie('token', `Bearer ${token}`, cookieOptions)
    .json({
      success: true,
      message,
      user,
      token,
    });
};
