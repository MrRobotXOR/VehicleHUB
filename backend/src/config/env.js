const requiredVars = ['MONGODB_URI', 'JWT_SECRET', 'JWT_EXPIRES_IN'];

const validateEnv = () => {
  const missing = requiredVars.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error(`[env] Missing required environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }

  // Warn if JWT secret looks like the default placeholder
  if (process.env.JWT_SECRET.length < 32) {
    console.warn('[env] WARNING: JWT_SECRET is shorter than 32 characters. Use a strong random secret in production.');
  }
};

module.exports = validateEnv;
