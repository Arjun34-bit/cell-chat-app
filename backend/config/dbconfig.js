const mongoose = require("mongoose");
const colors = require("colors");

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error(
        "MONGO_URI is missing. Add it to the repository root .env file."
      );
    }
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected ${conn.connection.host}`.white.bold);
  } catch (error) {
    console.log(`Error ${error.message}`.red.bold);
    process.exit(1);
  }
};

module.exports = connectDB;
