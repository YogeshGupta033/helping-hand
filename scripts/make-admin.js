const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

async function makeAdmin() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  const result = await mongoose.connection.db
    .collection('users')
    .updateOne(
      { email: 'admin@helpinghand.com' }, // ← Change this!
      { $set: { role: 'admin' } }
    );

  if (result.modifiedCount > 0) {
    console.log('✅ User is now ADMIN!');
  } else {
    console.log('❌ User not found. Check email!');
  }

  await mongoose.disconnect();
  process.exit(0);
}

makeAdmin().catch(console.error);