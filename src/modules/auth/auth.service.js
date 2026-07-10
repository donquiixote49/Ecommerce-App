import userModel from "../../DB/models/user.model.js";
import randomstring from "randomstring";
import { compareHash, hash } from "../../utils/hash/hash.js";
import { createToken, verifyToken } from "../../utils/token/token.js";
import otpModel from "../../DB/models/otp.model.js";
import { emailEmitter, emailSubject } from "../../utils/email/email.event.js";

export const register = async (req, res, next) => {
  const { email, password, confirmPassword } = req.body;
  const checkUserExist = await userModel.findOne({ email });
  if (checkUserExist)
    return next(new Error("email already exist", { cause: 409 }));
  if (password !== confirmPassword)
    return next(new Error("password does not match confirmPassword"));
  const user = await userModel.create({ ...req.body });

  const otp = randomstring.generate({ length: 8, charset: "alphanumeric" });
  await otpModel.create({ userId: user._id, otp });
  emailEmitter.emit("sendEmail", {
    email,
    otp,
    user,
    subject: emailSubject.register,
  });
  return res
    .status(201)
    .json({ success: true, message: "user created successfully", user });
};

export const activateAccount = async (req, res, next) => {
  const { otp } = req.body;
  const otpRecord = await otpModel.findOne({ otp });
  if (!otpRecord) return next(new Error("invalid otp", { cause: 404 }));
  const user = await userModel.findByIdAndUpdate(
    otpRecord.userId,
    { isConfirmed: true },
    { new: true },
  );

  if (!user) return next(new Error("user not found", { cause: 404 }));

  return res
    .status(200)
    .json({ success: true, message: "account activated successfully" });
};

export const login = async (req, res, next) => {
  const { email, password } = req.body;
  const user = await userModel.findOne({ email });
  if (!user) return next(new Error("invalid email", { cause: 400 }));
  const isMatch = compareHash({ plainText: password, hashText: user.password });
  if (!isMatch) return next(new Error("invalid password", { cause: 400 }));
  if (!user.isConfirmed)
    return next(new Error("please confirm your email", { cause: 400 }));

  const accessToken = createToken({
    payload: { id: user._id, isLoggedIn: true },
    signature: process.env.JWT_SECRET_KEY,
    options: { expiresIn: process.env.TOKEN_EXPIRE_TIME },
  });
  const refreshToken = createToken({
    payload: { id: user._id, isLoggedIn: true },
    signature: process.env.JWT_REFRESH_SECRET_KEY,
    options: { expiresIn: process.env.REFRESH_TOKEN_EXPIRE_TIME },
  });

  return res.status(200).json({
    success: true,
    message: "user logged in successfully",
    accessToken,
    refreshToken,
  });
};

export const forgotPassword = async (req, res, next) => {
  const { email } = req.body;
  const user = await userModel.findOne({ email });
  if (!user) return next(new Error("invalid email", { cause: 404 }));
  const otp = randomstring.generate({ length: 8, charset: "alphanumeric" });
  await otpModel.create({ userId: user._id, otp });
  emailEmitter.emit("sendEmail", {
    email,
    otp,
    user,
    subject: emailSubject.forgotPassword,
  });
  return res
    .status(200)
    .json({ success: true, message: "otp sent to your email" });
};

export const resetPassword = async (req, res, next) => {
  const { otp, newPassword, confirmPassword } = req.body;
  const otpRecord = await otpModel.findOne({ otp });
  if (!otpRecord) return next(new Error("invalid otp", { cause: 404 }));
  if (newPassword !== confirmPassword)
    return next(
      new Error("password does not match confirmPassword", { cause: 400 }),
    );
  const hashPassword = hash({ plainText: newPassword });
  await userModel.findByIdAndUpdate(
    otpRecord.userId,
    { password: hashPassword },
    { new: true },
  );
  res
    .status(200)
    .json({ success: true, message: "password reset successfully" });
};

export const newAccessToken = async (req, res, next) => {
  const { refreshToken } = req.body;
  const payload = verifyToken({
    token: refreshToken,
    signature: process.env.JWT_REFRESH_SECRET_KEY,
  });
  const user = await userModel.findById(payload.id);
  if (!user) return next(new Error("invalid refresh token", { cause: 404 }));

  if (
    parseInt((user.credentialChangeTime?.getTime() || 0) / 1000) >= payload.iat
  ) {
    return next(new Error(`please log in again`, { cause: 400 }));
  }

  const accessToken = createToken({
    payload: { id: user._id, isLoggedIn: true, email: user.email },
    signature: process.env.JWT_SECRET_KEY,
    options: { expiresIn: process.env.TOKEN_EXPIRE_TIME },
  });

  return res.status(200).json({
    success: true,
    data: {
      accessToken,
    },
  });
};
