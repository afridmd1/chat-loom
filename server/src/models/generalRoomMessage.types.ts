import { Document, Types } from "mongoose";

export interface IGeneralRoomMessage extends Document {
  senderId: Types.ObjectId;
  text?: string;
  media?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
