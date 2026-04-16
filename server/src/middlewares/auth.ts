//@types
import type { Request, Response, NextFunction } from "express";

import User from "../models/user.js";
import verifyToken from "../utils/verifyToken.js";

type jwtPayloadType = {
  userId: string;
};

const isAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization;

    if (!token) {
      const error = new Error("No token provided") as any;
      error.statusCode = 401;
      throw error;
    }

    const jwtSecret = process.env.JWT_LOGINSECRET;
    if (!jwtSecret) {
      const error = new Error("JWT secret not configured") as any;
      error.statusCode = 500;
      throw error;
    }

    const decoded = verifyToken(token, jwtSecret);
    if (!decoded) {
      const error = new Error("Session expired, login again") as any;
      error.statusCode = 401;
      throw error;
    }

    const jwtPayload = decoded as jwtPayloadType;

    const user = await User.findById(jwtPayload.userId);
    if (!user) {
      const error = new Error("User not registered") as any;
      error.statusCode = 401;
      throw error;
    }

    req.userId = jwtPayload.userId;
    next();
  } catch (err) {
    next(err);
  }
};

export default isAuth;
