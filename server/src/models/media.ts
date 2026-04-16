import { Schema, model } from "mongoose";

//@types
import type { IMedia } from "./media.types.js";

const mediaSchema = new Schema<IMedia>({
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

const Media = model<IMedia>("Media", mediaSchema);
export default Media;
