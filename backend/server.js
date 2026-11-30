import dotenv from 'dotenv';
import connectDB from './config/db.js';
import User from './models/User.js';
import seedData from './utils/seeder.js';
import createApp from './app.js';

dotenv.config();

// Connect to Database
connectDB();

const app = createApp();

// Post-DB connection seeder runner (Auto-seed if no user exists)
const runAutoSeeding = async () => {
  try {
    const userCount = await User.countDocuments({});
    if (userCount === 0) {
      console.log('No users found in database. Initiating auto-seeding...');
      await seedData();
    }
  } catch (error) {
    console.error(`Auto-seeding check failed: ${error.message}`);
  }
};

// Check and seed
setTimeout(runAutoSeeding, 3000); // Small timeout to ensure mongoose connects first

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
