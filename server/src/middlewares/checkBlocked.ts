//@types
import type { Request, Response, NextFunction } from "express";

//models
import User from "../models/user.js";

type Params = {
  friendId: string;
};

const checkBlocked = async (
  req: Request<Params>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = req;
    const { friendId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      const error = new Error("User not found") as any;
      error.statusCode = 404;
      throw error;
    }

    let errorMsg1;
    if (req.url === `/send/${friendId}`) {
      errorMsg1 = "You cannot send msg to blocked user";
    } else if (req.url === `/delete-conversationBtwUsers/${friendId}`) {
      errorMsg1 = "You cannot clear/delete conversation, unblock first.";
    }

    if (user.blocked.some((id) => id.toString() === friendId)) {
      const error = new Error(errorMsg1) as any;
      error.statusCode = 400;
      throw error;
    }

    const friend = await User.findById(friendId);

    if (!friend) {
      const error = new Error("Friend not found") as any;
      error.statusCode = 404;
      throw error;
    }

    let errorMsg2;
    if (req.url === `/send/${friendId}`) {
      errorMsg2 = "You cannot send msg, because you were blocked.";
    } else if (req.url === `/delete-conversationBtwUsers/${friendId}`) {
      errorMsg2 =
        "You cannot clear/delete conversation, because you were blocked.";
    }

    if (friend.blocked.some((id) => id.toString() === userId)) {
      const error = new Error(errorMsg2) as any;
      error.statusCode = 400;
      throw error;
    }

    next();
  } catch (err) {
    next(err);
  }
};

export default checkBlocked;
