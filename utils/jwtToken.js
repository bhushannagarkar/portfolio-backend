// generateToken.js
export const generateToken = (user, message, statusCode, res) => {
  const token = user.generateJsonWebToken();
  
  // For Netlify, we need to adjust the cookie settings
  const cookieOptions = {
    expires: new Date(Date.now() + 8 * 3600000), // 8 hours
    httpOnly: true,
    secure: true, // Always true for Netlify
    sameSite: 'None',
    path: '/'
    // Don't set domain for Netlify - it will use the deployment domain automatically
  };

  // In development
  if (process.env.NODE_ENV === 'development') {
    cookieOptions.secure = false;
    cookieOptions.sameSite = 'Lax';
  }

  res
    .status(statusCode)
    .cookie('token', token, cookieOptions)
    .json({
      success: true,
      message,
      user,
      token,
    });
};