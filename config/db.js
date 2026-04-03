import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error('❌ MONGO_URI is not defined in environment variables');
    console.error('Please create a .env file with your MongoDB Atlas connection string.');
    process.exit(1);
  }

  try {
    console.log('🔄 Connecting to MongoDB Atlas...');
    await mongoose.connect(uri, {
      dbName: process.env.MONGO_DB_NAME || undefined,
    });
    console.log('✅ Connected to MongoDB Atlas');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    console.error('');
    if (err.message.includes('authentication failed') || err.message.includes('bad auth')) {
      console.error('🔐 Authentication Failed - Common fixes:');
      console.error('   1. Check your username and password in the connection string');
      console.error('   2. URL-encode special characters in password (@ = %40, # = %23, etc.)');
      console.error('   3. Verify the database user exists in MongoDB Atlas');
      console.error('   4. Make sure your IP is whitelisted in Network Access');
      console.error('');
      console.error('   See MONGODB_FIX.md for detailed instructions.');
    } else {
      console.error('Please check your MONGO_URI in the .env file.');
      console.error('See MONGODB_FIX.md for troubleshooting help.');
    }
    process.exit(1);
  }
}

