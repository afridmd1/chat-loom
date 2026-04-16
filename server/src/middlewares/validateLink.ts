//@types
import type { Request, Response, NextFunction } from "express";

//models
import User from "../models/user.js";

//utils
import verifyToken from "../utils/verifyToken.js";

type JwtPayloadType = {
  userId: string;
};

const validateLink = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.headers.authorization;
    const { userId } = req.params;

    if (!token) {
      const error = new Error("No token provided") as any;
      error.statusCode = 401;
      throw error;
    }

    //finding user in db
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error("Invalid user id.") as any;
      error.statusCode = 401;
      throw error;
    }

    //verifying token
    const decoded = verifyToken(
      token,
      `ForgotPassword-Secret+${user.password}`,
    );
    if (!decoded) {
      const error = new Error(
        "Link expired go back and generate the new link",
      ) as any;
      error.statusCode = 401;
      throw error;
    }

    const jwtPayload = decoded as JwtPayloadType;

    req.userId = jwtPayload.userId;

    next();
  } catch (err) {
    next(err);
  }
};

export default validateLink;
