const mongoose = require('mongoose');

const getHealth = (req, res) => {
  const dbStatus = mongoose.connection.readyState;

  const dbStatusMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  res.status(200).json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'VehicleHub API',
    version: '1.0.0',
    database: {
      status: dbStatusMap[dbStatus] || 'unknown',
      ready: dbStatus === 1,
    },
  });
};

module.exports = { getHealth };
