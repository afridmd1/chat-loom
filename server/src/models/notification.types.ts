import { Document, Types } from "mongoose";

export interface INotification extends Document {
  type: "friendRequest" | "friendRequestAccepted";
  from: Types.ObjectId;
  to: Types.ObjectId;
  content: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}
