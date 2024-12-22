export const generateToken = (user, message, statusCode, res) => {
  const token = user.generateJsonWebToken();
  res
    .status(statusCode)
    .cookie("token", "Bearer " + token, {
      expires: new Date(Date.now() + 8 * 3600000
        // Date.now() + 8 * 24 * 60 * 60 * 1000
      ),
      httpOnly: process.env.NODE_ENV === "production",
      secure: process.env.NODE_ENV === "production",
      sameSite:"None",
    })
    .json({
      success: true,
      message,
      user,
      token,
    });
};

