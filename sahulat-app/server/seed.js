import dotenv from 'dotenv';
import connectDB from './config/db.js';
import User from './models/User.js';

dotenv.config();
await connectDB();

const seedUsers = async () => {
  try {
    await User.deleteMany();
    await User.create([
      { name: 'Admin Sahulat', email: 'admin@sahulat.pk', password: 'password123', role: 'Admin' },
      { name: 'Ali Electrician', email: 'provider@sahulat.pk', password: 'password123', role: 'Provider', providerProfile: { category: 'Electrician', area: 'Gulshan-e-Iqbal', verificationStatus: 'Verified' } },
      { name: 'Sara Plumber', email: 'provider2@sahulat.pk', password: 'password123', role: 'Provider', providerProfile: { category: 'Plumber', area: 'DHA', verificationStatus: 'Pending' } },
      { name: 'Kanwal Customer', email: 'customer@sahulat.pk', password: 'password123', role: 'Customer', walletBalance: 10000 }
    ]);
    console.log('Seeded Admin, 2 Providers, and 1 Customer! (Password: password123)');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedUsers();
