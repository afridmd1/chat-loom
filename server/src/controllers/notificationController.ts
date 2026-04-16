//@types
import type { Request, Response, NextFunction } from "express";

import Notification from "../models/notification.js";
import User from "../models/user.js";

interface CreateNotificationRequestParams {
  receiverId: string;
}

export const getallNotifications = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = req;
    const allNotifications = await Notification.find({ to: userId });
    return res.status(200).json(allNotifications.reverse());
  } catch (err) {
    next(err);
  }
};

export const createNotificationAndSend = async (
  req: Request<CreateNotificationRequestParams>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = req;
    const { receiverId } = req.params;
    const { notificationType } = req.body;

    let content;
    let message;
    if (notificationType === "friendRequest") {
      const user = await User.findById(userId);

      if (!user) {
        const error = new Error("User not found") as any;
        error.status = 404;
        throw error;
      }

      content = `${user.userName} sent you a friend request.`;
      message = "Friend request sent successfully.";
    } else if (notificationType === "friendRequestAccepted") {
      const user = await User.findById(userId);

      if (!user) {
        const error = new Error("User not found") as any;
        error.status = 404;
        throw error;
      }

      content = `${user.userName} accepted your friend request.`;
      message = "Friend request accepted successfully.";
    }

    const newNotification = await Notification.create({
      type: notificationType,
      from: userId,
      to: receiverId,
      content,
    });

    return res.status(201).json({
      newRequest: newNotification,
      message: message,
    });
  } catch (err) {
    next(err);
  }
};

export const markAsRead = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { notificationId } = req.body;

    const notification = await Notification.findById(notificationId);
    if (!notification) {
      const error = new Error("Notification not found") as any;
      error.status = 404;
      throw error;
    }
    notification.isRead = true;
    await notification.save();
    return res.status(201).json({
      message: "Notification marked as read",
    });
  } catch (err) {
    next(err);
  }
};

export const deleteNotification = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { notificationId } = req.params;
    const result = await Notification.findByIdAndDelete(notificationId);
    return res.status(201).json({
      message: "Notification deleted successfully",
      result,
    });
  } catch (err) {
    next(err);
  }
};
