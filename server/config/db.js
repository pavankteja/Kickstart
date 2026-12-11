const mongoose = require('mongoose');

let connection = global.mongooseConnection;

function connectDB() {
  if (!connection) {
    connection = mongoose
      .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
      .catch((err) => {
        connection = null;
        global.mongooseConnection = null;
        throw err;
      });
    global.mongooseConnection = connection;
  }
  return connection;
}

module.exports = connectDB;
