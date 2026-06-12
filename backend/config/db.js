const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/vehicle-rental');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('------- DATABASE CONNECTION WARNING -------');
    console.error(`Error connecting to MongoDB: ${error.message}`);
    console.error('Please ensure MongoDB is installed and running locally on port 27017,');
    console.error('or configure a remote MongoDB Atlas URI in your backend/.env file.');
    console.error('-------------------------------------------');
    // We do not exit the process, allowing the server to run with mock capabilities if needed
    // or just let Mongoose attempt to reconnect in the background.
  }
};

module.exports = connectDB;
