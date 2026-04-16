import { Document, Types } from "mongoose";

export interface IUser extends Document {
  userName: string;
  email: string;
  password: string;
  gender: "male" | "female";
  profilePicture?: string;
  bio?: string;
  friends: Types.ObjectId[];
  blocked: Types.ObjectId[];
  sentRequests: Types.ObjectId[];
  pendingRequests: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}
