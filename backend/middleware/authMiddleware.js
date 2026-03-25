import jwt from "jsonwebtoken";
import User from "../models/User.js";

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401);
    next(new Error("Not authorized"));
    return;
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user) {
      res.status(401);
      next(new Error("User not found"));
      return;
    }

    next();
  } catch (error) {
    res.status(401);
    next(new Error("Token failed"));
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
    return;
  }

  res.status(403);
  next(new Error("Admin access only"));
};

export { protect, admin };
