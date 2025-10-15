const mongoose = require('mongoose');
require('dotenv').config();

console.log('Testing MongoDB connection...');
console.log('Connection string:', process.env.MONGODB_URI);

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ MongoDB Connected Successfully!');
  console.log('Database name:', mongoose.connection.db.databaseName);
  process.exit(0);
})
.catch(err => {
  console.log('❌ MongoDB Connection Error:');
  console.log('Error message:', err.message);
  console.log('Error code:', err.code);
  if (err.reason) {
    console.log('Reason:', err.reason);
  }
  process.exit(1);
});

// Set a timeout to avoid hanging
setTimeout(() => {
  console.log('⏰ Connection timeout after 10 seconds');
  process.exit(1);
}, 10000);