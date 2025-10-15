const mongoose = require('mongoose');
const Course = require('./models/Course');
require('dotenv').config();

const sampleCourses = [
  {
    id: 'course01',
    title: 'Intro to AI',
    instructor: 'Dr. Smith',
    duration: '6 weeks',
    description: 'Learn the fundamentals of Artificial Intelligence and machine learning concepts.',
    category: 'Technology',
    level: 'Beginner'
  },
  {
    id: 'course02',
    title: 'Web Development Bootcamp',
    instructor: 'Prof. Johnson',
    duration: '12 weeks',
    description: 'Complete web development course covering HTML, CSS, JavaScript, and modern frameworks.',
    category: 'Technology',
    level: 'Beginner'
  },
  {
    id: 'course03',
    title: 'Data Science Fundamentals',
    instructor: 'Dr. Williams',
    duration: '8 weeks',
    description: 'Introduction to data science, statistics, and data visualization techniques.',
    category: 'Data Science',
    level: 'Intermediate'
  },
  {
    id: 'course04',
    title: 'Digital Marketing Strategy',
    instructor: 'Ms. Brown',
    duration: '4 weeks',
    description: 'Learn effective digital marketing strategies and social media management.',
    category: 'Business',
    level: 'Beginner'
  },
  {
    id: 'course05',
    title: 'Advanced React Development',
    instructor: 'Mr. Davis',
    duration: '10 weeks',
    description: 'Deep dive into React ecosystem, state management, and advanced patterns.',
    category: 'Technology',
    level: 'Advanced'
  },
  {
    id: 'course06',
    title: 'Python for Beginners',
    instructor: 'Dr. Wilson',
    duration: '8 weeks',
    description: 'Learn Python programming from scratch with hands-on projects.',
    category: 'Programming',
    level: 'Beginner'
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/course_enrollment', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('Connected to MongoDB');
    
    // Clear existing courses
    await Course.deleteMany({});
    console.log('Cleared existing courses');
    
    // Insert sample courses
    const insertedCourses = await Course.insertMany(sampleCourses);
    console.log(`Inserted ${insertedCourses.length} sample courses`);
    
    console.log('Database seeded successfully!');
    
    // Close connection
    await mongoose.connection.close();
    console.log('Database connection closed');
    
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function
seedDatabase();