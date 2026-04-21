import jwt from "jsonwebtoken";

export const createToken = ({
  payload,
  signature = process.env.JWT_SECRET_KEY,
  options = {},
}) => {
  return jwt.sign(payload, signature, options);
};

export const verifyToken = ({
  token,
  signature = process.env.JWT_SECRET_KEY,
  options = {},
}) => {
  return jwt.verify(token, signature, options);
};
