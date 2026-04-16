import { Schema, model } from "mongoose";

//@types
import type { IGeneralRoomMessage } from "./generalRoomMessage.types.js";

const generalRoomMessageSchema = new Schema<IGeneralRoomMessage>(
  {
    senderId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    text: {
      type: String,
      default: "",
    },
    media: {
      type: Schema.Types.ObjectId,
      ref: "GeneralRoomMedia",
    },
  },
  { timestamps: true },
);

const GeneralRoomMessage = model<IGeneralRoomMessage>(
  "GeneralRoomMessage",
  generalRoomMessageSchema,
);
export default GeneralRoomMessage;
