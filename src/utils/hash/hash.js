import bcrypt from "bcrypt";

export const hash = ({
  plainText,
  saltRounds = Number(process.env.SALT_ROUNDS),
}) => {
  return bcrypt.hashSync(plainText, saltRounds);
};

export const compareHash = ({ plainText, hashText }) => {
  return bcrypt.compareSync(plainText, hashText);
};
