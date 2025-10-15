const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const fs = require('fs');
const path = require('path');

// GET /api/courses - Get all available courses
router.get('/', async (req, res) => {
  try {
    let courses = await Course.find({ isActive: true })
      .select('-__v')
      .sort({ createdAt: -1 });
    
    // Fallback to JSON file if no courses in database
    if (courses.length === 0) {
      try {
        const jsonPath = path.join(__dirname, '../data/courses.json');
        const jsonData = fs.readFileSync(jsonPath, 'utf8');
        courses = JSON.parse(jsonData);
        console.log('Loaded courses from JSON fallback');
      } catch (jsonError) {
        console.error('Error loading JSON fallback:', jsonError);
      }
    }
    
    res.json({
      success: true,
      data: courses,
      source: courses.length > 0 && courses[0]._id ? 'database' : 'json'
    });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching courses'
    });
  }
});

// GET /api/courses/:id - Get a specific course
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findOne({ 
      id: req.params.id, 
      isActive: true 
    }).select('-__v');
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    res.json({
      success: true,
      data: course
    });
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching course'
    });
  }
});

// POST /api/courses - Create a new course (Admin only)
router.post('/', async (req, res) => {
  try {
    const { id, title, instructor, duration, description, category, level } = req.body;
    
    // Check if course with same ID already exists
    const existingCourse = await Course.findOne({ id });
    if (existingCourse) {
      return res.status(400).json({
        success: false,
        message: 'Course with this ID already exists'
      });
    }
    
    const course = new Course({
      id,
      title,
      instructor,
      duration,
      description,
      category,
      level
    });
    
    const savedCourse = await course.save();
    
    res.status(201).json({
      success: true,
      data: savedCourse,
      message: 'Course created successfully'
    });
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating course'
    });
  }
});

// POST /api/courses/load-json - Load courses from JSON file into database
router.post('/load-json', async (req, res) => {
  try {
    const jsonPath = path.join(__dirname, '../data/courses.json');
    const jsonData = fs.readFileSync(jsonPath, 'utf8');
    const coursesData = JSON.parse(jsonData);
    
    // Clear existing courses
    await Course.deleteMany({});
    
    // Insert courses from JSON
    const insertedCourses = await Course.insertMany(coursesData);
    
    res.json({
      success: true,
      message: `Successfully loaded ${insertedCourses.length} courses from JSON`,
      data: insertedCourses
    });
  } catch (error) {
    console.error('Error loading courses from JSON:', error);
    res.status(500).json({
      success: false,
      message: 'Error loading courses from JSON'
    });
  }
});

module.exports = router;