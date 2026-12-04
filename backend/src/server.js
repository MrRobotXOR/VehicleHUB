require('dotenv').config();

const validateEnv = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');

// Validate required environment variables before anything else
validateEnv();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`VehicleHub API running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
  });
};

startServer().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
