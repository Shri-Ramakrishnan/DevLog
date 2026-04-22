import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import { verifyAccessToken } from "../utils/jwt.js";

export const protect = asyncHandler(async (req, res, next) => {
  const authorization = req.headers.authorization || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.split(" ")[1]
    : null;

  if (!token) {
    res.status(401);
    throw new Error("Authentication required.");
  }

  const decoded = verifyAccessToken(token);
  const user = await User.findById(decoded.userId).select("-password");

  if (!user || user.isBanned) {
    res.status(401);
    throw new Error("Account is unavailable.");
  }

  req.user = user;
  next();
});

export const optionalAuth = asyncHandler(async (req, res, next) => {
  const authorization = req.headers.authorization || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.split(" ")[1]
    : null;

  if (!token) {
    next();
    return;
  }

  try {
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.userId).select("-password");
    if (user && !user.isBanned) {
      req.user = user;
    }
  } catch (error) {
    req.user = null;
  }

  next();
});

export const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    res.status(403);
    throw new Error("Admin access required.");
  }

  next();
};
