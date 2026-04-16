import jwt, { SignOptions } from "jsonwebtoken";

const generateToken = (
  userId: string,
  secret: string,
  expiresIn: SignOptions["expiresIn"],
) => {
  return jwt.sign({ userId }, secret, {
    expiresIn: expiresIn,
  });
};

export default generateToken;
