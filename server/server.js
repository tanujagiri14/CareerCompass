require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const User = require('./models/User');
const seedData = require('./utils/seeder');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Auto-seed if database is empty
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('[Server] Database is empty. Running initial seeder automatically...');
      await seedData();
    }

    const server = http.createServer(app);

    server.listen(PORT, () => {
      console.log(`=======================================================`);
      console.log(`🧭 CareerCompass Server running on http://localhost:${PORT}`);
      console.log(`⭐ Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔑 Admin Demo:   admin@careercompass.com / Admin@123`);
      console.log(`🎓 Student Demo: student@careercompass.com / Student@123`);
      console.log(`=======================================================`);
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (err) => {
      console.error(`Unhandled Rejection Error: ${err.message}`);
    });
  } catch (error) {
    console.error(`Failed to launch server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
