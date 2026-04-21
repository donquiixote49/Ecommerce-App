import mongoose, { model } from "mongoose";
import { hash } from "../../utils/hash/hash.js";
import { encrypt } from "../../utils/encryption/encryption.js";

export const roles = {
  user: "user",
  admin: "admin",
};

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      minLength: [3, "firstName must be at least 3 characters"],
      maxLength: [20, "firstName must be at most 20 characters"],
    },
    lastName: {
      type: String,
      required: true,
      minLength: [3, "lastName must be at least 3 characters"],
      maxLength: [20, "lastName must be at most 20 characters"],
    },
    email: {
      type: String,
      required: true,
      unique: true,
      match: [
        /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/,
        `please provide a valid email address`,
      ],
    },
    password: {
      type: String,
      required: true,
      minLength: [6, "password must be at least 6 characters"],
      maxLength: [30, "password must be at most 30 characters"],
    },
    role: {
      type: String,
      enum: Object.values(roles),
      default: "user",
    },
    phoneNumber: {
      type: String,
      required: true,
      match: [
        /^(\\+20|0020|0)?1[0-2,5]{1}[0-9]{8}$/,
        "please provide a valid Phone number",
      ],
    },
    isConfirmed: {
      type: Boolean,
      default: false,
    },
    credentialChangeTime: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function () {
  if (this.isNew) {
    const hashPassword = hash({ plainText: this.password });
    const encryptedPhone = encrypt({ plainText: this.phoneNumber });
    this.password = hashPassword;
    this.phoneNumber = encryptedPhone;
  }
});

const userModel = model("User", userSchema);

export default userModel;
