import { Schema, model } from "mongoose";

//@types
import type { IConversation } from "./conversation.types.js";

const conversationSchema = new Schema<IConversation>(
  {
    participants: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    messages: [
      {
        type: Schema.Types.ObjectId,
        ref: "Message",
      },
    ],
  },
  { timestamps: true },
);

const Conversation = model<IConversation>("Conversation", conversationSchema);
export default Conversation;
