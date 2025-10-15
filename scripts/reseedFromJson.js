const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const Course = require('../models/Course');

async function reseed() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/course_enrollment';
  console.log(`Connecting to ${mongoUri} ...`);
  await mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });

  try {
    const jsonPath = path.join(__dirname, '../data/courses.json');
    const jsonData = fs.readFileSync(jsonPath, 'utf8');
    const courses = JSON.parse(jsonData);

    console.log('Dropping existing courses...');
    await Course.deleteMany({});

    console.log(`Inserting ${courses.length} courses from JSON...`);
    await Course.insertMany(courses);

    console.log('Reseed complete.');
  } catch (err) {
    console.error('Reseed failed:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

reseed();


