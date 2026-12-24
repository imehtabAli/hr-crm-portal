const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Consultancy = require('./models/Consultancy');

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    await User.deleteMany();
    await Consultancy.deleteMany();

    const hashedPassword = await bcrypt.hash('Password@123', 10);

    // 1. Super Admin
    const superAdmin = await User.create({
      name: 'Super Admin',
      email: 'superadmin@hrcrm.com',
      password: hashedPassword,
      role: 'SUPER_ADMIN',
      consultancyId: null
    });

    // 2. Two Separate Consultancies (For Multi-Tenant Isolation Demo)
    const apex = await Consultancy.create({
      name: 'Apex HR Consultancy',
      email: 'contact@apexhr.com',
      phone: '9876543210',
      address: 'Noida Sector 62',
      createdBy: superAdmin._id
    });

    const nova = await Consultancy.create({
      name: 'Nova Talent Solutions',
      email: 'contact@novatalent.com',
      phone: '9123456780',
      address: 'Gurugram Cyber City',
      createdBy: superAdmin._id
    });

    // 3. Consultancy Admins & Staff
    await User.insertMany([
      {
        name: 'Rahul (Apex Admin)',
        email: 'admin@apexhr.com',
        password: hashedPassword,
        role: 'CONSULTANCY_ADMIN',
        consultancyId: apex._id
      },
      {
        name: 'Priya (Apex Staff)',
        email: 'staff@apexhr.com',
        password: hashedPassword,
        role: 'STAFF',
        consultancyId: apex._id
      },
      {
        name: 'Aarav (Nova Admin)',
        email: 'admin@novatalent.com',
        password: hashedPassword,
        role: 'CONSULTANCY_ADMIN',
        consultancyId: nova._id
      },
      {
        name: 'Sneha (Nova Staff)',
        email: 'staff@novatalent.com',
        password: hashedPassword,
        role: 'STAFF',
        consultancyId: nova._id
      }
    ]);

    console.log('Seed successful!');
    console.log('All accounts password: Password@123');
    console.log('Super Admin: superadmin@hrcrm.com');
    console.log('Apex Admin:  admin@apexhr.com | Staff: staff@apexhr.com');
    console.log('Nova Admin:  admin@novatalent.com | Staff: staff@novatalent.com');
    process.exit();
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seedData();