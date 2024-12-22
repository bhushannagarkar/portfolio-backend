export const generateToken = (user, message, statusCode, res) => {
  const token = user.generateJsonWebToken();

  // Determine cookie settings based on the environment
  const isProduction = process.env.NODE_ENV === 'production';

  const cookieOptions = {
    expires: new Date(Date.now() + 8 * 3600000), // Cookie expiration set to 8 hours
    httpOnly: true, // Prevents client-side scripts from accessing the cookie
    secure: isProduction, // Secure cookies for production
    sameSite: isProduction ? 'None' : 'Lax', // 'None' for cross-site in production, 'Lax' for local development
    path: '/', // Make cookie available across the application
  };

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
