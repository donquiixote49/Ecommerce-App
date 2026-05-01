import userModel from "../../DB/models/user.model.js";
import { compareHash, hash } from "../../utils/hash/hash.js";

export const updatePassword = async (req, res, next) => {
  const { user } = req;
  const { oldPassword, newPassword, confirmPassword } = req.body;
  const matchHash = compareHash({
    plainText: oldPassword,
    hashText: user.password,
  });
  if (!matchHash)
    return next(new Error("old password is incorrect", { cause: 400 }));
  if (newPassword !== confirmPassword)
    return next(
      new Error("newPassword must match confirmPassword", { cause: 400 }),
    );
  const updatedPassword = hash({ plainText: newPassword });
  const updatedUser = await userModel.findByIdAndUpdate(
    user._id,
    { password: updatedPassword, credentialChangeTime: Date.now() },
    { returnDocument: "after" },
  );
  return res.status(200).json({
    success: true,
    message: "password updated successfully",
    updatedUser,
  });
};

export const getLoggedInUser = async (req, res, next) => {
  const { user } = req;
  return res.status(200).json({
    success: true,
    data: {
      user,
    },
  });
};
