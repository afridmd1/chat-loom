import { Schema, model } from "mongoose";

//@types
import type { IMessage } from "./message.types.js";

const messageSchema = new Schema<IMessage>(
  {
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: {
      type: String,
      default: "",
    },
    media: {
      type: Schema.Types.ObjectId,
      ref: "Media",
    },
  },
  { timestamps: true },
);

const Message = model<IMessage>("Message", messageSchema);
export default Message;
