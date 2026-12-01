import mongoose from "mongoose";

const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not configured");
    }

    const connection = await mongoose.connect(
      process.env.MONGODB_URI,
      {
        dbName: "sscwebapp",
      }
    );

    console.log(
      `MongoDB connected: ${connection.connection.host}/${connection.connection.name}`
    );

  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;