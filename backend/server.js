const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Enable CORS
app.use(cors());

// Body parser middleware
app.use(express.json());

// Import route files
const authRoutes = require('./routes/authRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);

// Base route
app.get('/', (req, res) => {
  res.json({ name: 'DriveEase Vehicle Rental API (India)', status: 'Running', version: '2.0.0' });
});

// ─── Automatic Database Seeder ────────────────────────────────────────────────
const seedDatabase = async () => {
  try {
    const User = require('./models/User');
    const Vehicle = require('./models/Vehicle');
    const ensureDemoUser = async ({ name, email, password, role }) => {
      let user = await User.findOne({ email }).select('+password');
      if (!user) {
        return User.create({ name, email, password, role });
      }
      user.name = name;
      user.role = role;
      user.password = password;
      return user.save();
    };

    console.log('\n🌱 Seeding database with Indian demo data...\n');

    // 1. Create Admin
    await ensureDemoUser({
      name: 'DriveEase Admin',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin'
    });
    console.log('✅ Admin ready: admin@example.com / password123');

    // 2. Create default Customer
    await ensureDemoUser({
      name: 'Ravi Kumar',
      email: 'customer@example.com',
      password: 'password123',
      role: 'customer'
    });

    // 3. Create default Owner
    const owner = await ensureDemoUser({
      name: 'Priya Sharma',
      email: 'owner@example.com',
      password: 'password123',
      role: 'owner'
    });

    console.log('✅ Demo accounts created:');
    console.log('   Customer: customer@example.com / password123');
    console.log('   Owner:    owner@example.com / password123');

    // 4. Seed Indian vehicles (all prices in ₹)
    const vehicleCount = await Vehicle.countDocuments();
    if (vehicleCount === 0) {
      await Vehicle.create([
        {
          name: 'Maruti Suzuki Swift',
          type: 'Car',
          vehicleNumber: 'KA-01-MJ-5678',
          state: 'Karnataka',
          city: 'Bengaluru',
          location: 'Bengaluru, Karnataka',
          pickupLocation: 'Koramangala, Bengaluru',
          dropLocation: 'Indiranagar, Bengaluru',
          lat: 12.9352,
          lng: 77.6245,
          pricePerDay: 1200,
          image: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=500&q=80',
          owner: owner._id,
          approvalStatus: 'Approved',
          availabilityStatus: 'Available'
        },
        {
          name: 'Royal Enfield Classic 350',
          type: 'Bike',
          vehicleNumber: 'TS-09-ER-8812',
          state: 'Telangana',
          city: 'Hyderabad',
          location: 'Hyderabad, Telangana',
          pickupLocation: 'Banjara Hills, Hyderabad',
          dropLocation: 'Jubilee Hills, Hyderabad',
          lat: 17.4126,
          lng: 78.4483,
          pricePerDay: 700,
          image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&q=80',
          owner: owner._id,
          approvalStatus: 'Approved',
          availabilityStatus: 'Available'
        },
        {
          name: 'Toyota Fortuner',
          type: 'SUV',
          vehicleNumber: 'MH-02-ZZ-9999',
          state: 'Maharashtra',
          city: 'Mumbai',
          location: 'Mumbai, Maharashtra',
          pickupLocation: 'Andheri West, Mumbai',
          dropLocation: 'Bandra, Mumbai',
          lat: 19.1136,
          lng: 72.8697,
          pricePerDay: 4500,
          image: 'https://images.unsplash.com/photo-1606016159991-dfe4f974be5c?w=500&q=80',
          owner: owner._id,
          approvalStatus: 'Approved',
          availabilityStatus: 'Available'
        },
        {
          name: 'Honda Activa 6G',
          type: 'Scooter',
          vehicleNumber: 'TN-22-SC-3344',
          state: 'Tamil Nadu',
          city: 'Chennai',
          location: 'Chennai, Tamil Nadu',
          pickupLocation: 'T Nagar, Chennai',
          dropLocation: 'Anna Nagar, Chennai',
          lat: 13.0418,
          lng: 80.2341,
          pricePerDay: 350,
          image: 'https://images.unsplash.com/photo-1599819811279-d5ad9cccf838?w=500&q=80',
          owner: owner._id,
          approvalStatus: 'Approved',
          availabilityStatus: 'Available'
        },
        {
          name: 'Hyundai Creta',
          type: 'SUV',
          vehicleNumber: 'MH-12-HY-7788',
          state: 'Maharashtra',
          city: 'Pune',
          location: 'Pune, Maharashtra',
          pickupLocation: 'Hinjewadi, Pune',
          dropLocation: 'Kothrud, Pune',
          lat: 18.5908,
          lng: 73.7380,
          pricePerDay: 2800,
          image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=500&q=80',
          owner: owner._id,
          approvalStatus: 'Approved',
          availabilityStatus: 'Available'
        },
        {
          name: 'Tata Nexon EV',
          type: 'Car',
          vehicleNumber: 'DL-10-TN-4421',
          state: 'Delhi',
          city: 'Delhi',
          location: 'Delhi, NCR',
          pickupLocation: 'Connaught Place, Delhi',
          dropLocation: 'Dwarka, Delhi',
          lat: 28.6315,
          lng: 77.2167,
          pricePerDay: 1800,
          image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=500&q=80',
          owner: owner._id,
          approvalStatus: 'Approved',
          availabilityStatus: 'Available'
        }
      ]);
      console.log('✅ Indian vehicles seeded successfully (prices in ₹).');
    }

    console.log('\n🚀 Database seeding complete!\n');
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
  }
};

// Start Server
const PORT = process.env.PORT || 5001;
app.listen(PORT, async () => {
  console.log(`\n🚀 Express Server running on port ${PORT}`);
  setTimeout(seedDatabase, 3000);
});
