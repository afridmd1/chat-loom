import mongoose from "mongoose";

async function connectToMongoDB(URI: string) {
  try {
    await mongoose.connect(URI);
    console.log("db connected");
  } catch (err) {
    console.log("Failed to connect database", err);
    process.exit(1);
  }
}

export default connectToMongoDB;
