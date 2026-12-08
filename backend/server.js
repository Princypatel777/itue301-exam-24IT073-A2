require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');
const registerParcelListeners = require('./listeners/parcelListeners');
const registerNotificationListener = require('./listeners/notificationListener');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    registerParcelListeners();
    registerNotificationListener();

    app.listen(PORT, () => {
      console.log(`SwiftParcel API server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
