import slugify from "slugify";
import RefreshToken from "../models/RefreshToken.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.js";

const refreshCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/api/auth",
};

const unauthenticatedPayload = {
  accessToken: null,
  refreshToken: null,
  user: null,
};

const buildAuthPayload = async (user) => {
  const durationConfig = process.env.JWT_REFRESH_EXPIRES_IN || "7d";
  const durationMs = durationConfig.endsWith("d")
    ? Number(durationConfig.replace("d", "")) * 24 * 60 * 60 * 1000
    : durationConfig.endsWith("h")
      ? Number(durationConfig.replace("h", "")) * 60 * 60 * 1000
      : durationConfig.endsWith("m")
        ? Number(durationConfig.replace("m", "")) * 60 * 1000
        : 7 * 24 * 60 * 60 * 1000;

  const tokenDoc = new RefreshToken({
    user: user._id,
    token: "pending",
    expiresAt: new Date(Date.now() + durationMs),
  });

  const refreshToken = signRefreshToken(tokenDoc._id.toString(), user._id.toString());
  tokenDoc.token = refreshToken;
  await tokenDoc.save();

  return {
    accessToken: signAccessToken(user._id.toString()),
    refreshToken,
    user: user.toProfileJSON(),
  };
};

export const signup = asyncHandler(async (req, res) => {
  const { name, username, email, password } = req.body;

  if (!name || !username || !email || !password) {
    res.status(400);
    throw new Error("Name, username, email, and password are required.");
  }

  const normalizedUsername = slugify(username, { lower: true, strict: true });
  const existingUser = await User.findOne({
    $or: [{ email: email.toLowerCase() }, { username: normalizedUsername }],
  });

  if (existingUser) {
    res.status(409);
    throw new Error("An account with that email or username already exists.");
  }

  const user = await User.create({
    name,
    username: normalizedUsername,
    email: email.toLowerCase(),
    password,
  });

  const authPayload = await buildAuthPayload(user);
  res.cookie("refreshToken", authPayload.refreshToken, refreshCookieOptions);
  res.status(201).json(authPayload);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required.");
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error("Invalid credentials.");
  }

  if (user.isBanned) {
    res.status(403);
    throw new Error("This account has been banned.");
  }

  await RefreshToken.deleteMany({ user: user._id });
  const authPayload = await buildAuthPayload(user);
  res.cookie("refreshToken", authPayload.refreshToken, refreshCookieOptions);
  res.json(authPayload);
});

export const refresh = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies.refreshToken || req.body.refreshToken;

  if (!incomingToken) {
    res.clearCookie("refreshToken", refreshCookieOptions);
    res.json(unauthenticatedPayload);
    return;
  }

  let decoded;

  try {
    decoded = verifyRefreshToken(incomingToken);
  } catch (error) {
    res.clearCookie("refreshToken", refreshCookieOptions);
    res.json(unauthenticatedPayload);
    return;
  }

  const tokenDoc = await RefreshToken.findOne({ _id: decoded.tokenId, token: incomingToken }).populate(
    "user"
  );

  if (!tokenDoc || tokenDoc.expiresAt < new Date()) {
    if (tokenDoc?._id) {
      await RefreshToken.findByIdAndDelete(tokenDoc._id);
    }
    res.clearCookie("refreshToken", refreshCookieOptions);
    res.json(unauthenticatedPayload);
    return;
  }

  if (!tokenDoc.user || tokenDoc.user.isBanned) {
    await RefreshToken.findByIdAndDelete(tokenDoc._id);
    res.clearCookie("refreshToken", refreshCookieOptions);
    res.json(unauthenticatedPayload);
    return;
  }

  await RefreshToken.findByIdAndDelete(tokenDoc._id);
  const authPayload = await buildAuthPayload(tokenDoc.user);
  res.cookie("refreshToken", authPayload.refreshToken, refreshCookieOptions);
  res.json(authPayload);
});

export const logout = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies.refreshToken || req.body.refreshToken;

  if (incomingToken) {
    await RefreshToken.findOneAndDelete({ token: incomingToken });
  }

  res.clearCookie("refreshToken", refreshCookieOptions);
  res.json({ message: "Logged out successfully." });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toProfileJSON() });
});
