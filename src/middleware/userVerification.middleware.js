const { userService } = require("../services");
const jwt = require("jsonwebtoken");
const catchAsync = require("../utils/catchAsync");

const checkUser = async (req, res, next) => {
  const token = req.header("Authorization") || req.header("authorization");
  if (!token) return res.status(401).send("Access Denied");
  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);

    req.user = await userService.findOneUser({
      where: { id: verified.user.id },
    });
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError")
      return res.status(401).send(error.message);
    return res.status(401).send("Invalid Token");
  }
};

module.exports = {
  checkUser,
};
