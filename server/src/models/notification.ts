import { Schema, model } from "mongoose";

//@types
import type { INotification } from "./notification.types.js";

const notificationSchema = new Schema<INotification>(
  {
    type: {
      type: String,
      required: true,
      enum: ["friendRequest", "friendRequestAccepted"],
    },
    from: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    to: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

const Notification = model<INotification>("Notification", notificationSchema);
export default Notification;
