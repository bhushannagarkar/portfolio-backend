export const generateToken = (user, message, statusCode, res) => {
  const token = user.generateJsonWebToken();
  res
    .status(statusCode)
    .cookie("token", "Bearer " + token, {
      expires: new Date(Date.now() + 8 * 3600000
        // Date.now() + 8 * 24 * 60 * 60 * 1000
      ),
      httpOnly: true, // Always set to true for JWT cookies
      secure: true,   // Always use secure in modern applications
      sameSite: 'None',
      path: '/',      // Ensure cookie is available across your domain
    })
    .json({
      success: true,
      message,
      user,
      token,
    });
};

