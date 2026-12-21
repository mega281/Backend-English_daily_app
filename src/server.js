require('dotenv').config();

const app = require('./app');
const { connectDatabase } = require('./configs/database');
const { validateAuthEnvironment } = require('./configs/auth');
const { connectCache } = require('./services/cache/redis-cache');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    validateAuthEnvironment();
    await connectDatabase();
    await connectCache();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();