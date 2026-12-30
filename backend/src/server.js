import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

const startServer = async () => {
  try {
    await connectDB();
    console.log('ATELIER: Connected to MongoDB');

    app.listen(env.port, () => {
      console.log(`ATELIER API running on http://localhost:${env.port} (${env.nodeEnv})`);
    });
  } catch (err) {
    console.error('ATELIER: Failed to start server:', err.message);
    process.exit(1);
  }
};

startServer();
