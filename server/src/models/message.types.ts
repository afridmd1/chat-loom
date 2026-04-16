import {Document, Types} from "mongoose";

export interface IMessage extends Document {
  conversationId: Types.ObjectId;
  senderId: Types.ObjectId;
  text: string;
  media?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}