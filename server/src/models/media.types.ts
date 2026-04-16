import { Document } from "mongoose";

export interface IMedia extends Document {
  mediaType: "image" | "video";
  mediaUrl: string;
}
