import { Document } from "mongoose";

export interface IGeneralRoomMedia extends Document {
  mediaType: "image" | "video";
  mediaUrl: string;
}
