import { Schema, model } from "mongoose";

//@types
import type { IGeneralRoomMedia } from "./generalRoomMedia.types.js";

const generalRoomMediaSchema = new Schema<IGeneralRoomMedia>({
  mediaType: {
    type: String,
    enum: ["image", "video"],
    required: true,
  },
  mediaUrl: {
    type: String,
    required: true,
  },
});

const GeneralRoomMedia = model<IGeneralRoomMedia>(
  "GeneralRoomMedia",
  generalRoomMediaSchema,
);
export default GeneralRoomMedia;
