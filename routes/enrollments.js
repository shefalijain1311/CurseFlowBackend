const express = require('express');
const router = express.Router();
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

// POST /api/enrollments - Enroll in a course
router.post('/', async (req, res) => {
  try {
    const { userId, courseId } = req.body;
    
    if (!userId || !courseId) {
      return res.status(400).json({
        success: false,
        message: 'User ID and Course ID are required'
      });
    }
    
    // Check if course exists
    const course = await Course.findOne({ id: courseId, isActive: true });
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({ userId, courseId });
    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: 'Already enrolled in this course'
      });
    }
    
    // Create enrollment
    const enrollment = new Enrollment({
      userId,
      courseId,
      enrolledAt: new Date().toISOString()
    });
    
    const savedEnrollment = await enrollment.save();
    
    res.status(201).json({
      success: true,
      data: savedEnrollment,
      message: 'Successfully enrolled in course'
    });
  } catch (error) {
    console.error('Error enrolling in course:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Already enrolled in this course'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error enrolling in course'
    });
  }
});

// GET /api/enrollments/my-courses/:userId - Get enrolled courses for a user
router.get('/my-courses/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }
    
    // Get enrollments with course details
    const enrollments = await Enrollment.find({ userId }).sort({ enrolledAt: -1 });
    
    // Get course details for each enrollment
    const enrolledCourses = await Promise.all(
      enrollments.map(async (enrollment) => {
        const course = await Course.findOne({ id: enrollment.courseId });
        return {
          enrollment: {
            enrolledAt: enrollment.enrolledAt,
            status: enrollment.status,
            progress: enrollment.progress
          },
          course: course
        };
      })
    );
    
    // Filter out enrollments where course was not found
    const validEnrollments = enrolledCourses.filter(item => item.course);
    
    res.json({
      success: true,
      data: validEnrollments,
      totalEnrolled: validEnrollments.length
    });
  } catch (error) {
    console.error('Error fetching enrolled courses:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching enrolled courses'
    });
  }
});

// GET /api/enrollments/check/:userId/:courseId - Check if user is enrolled in a course
router.get('/check/:userId/:courseId', async (req, res) => {
  try {
    const { userId, courseId } = req.params;
    
    const enrollment = await Enrollment.findOne({ userId, courseId });
    
    res.json({
      success: true,
      isEnrolled: !!enrollment,
      enrollment: enrollment || null
    });
  } catch (error) {
    console.error('Error checking enrollment:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking enrollment status'
    });
  }
});

// PATCH /api/enrollments/:userId/:courseId - Update enrollment status or progress
router.patch('/:userId/:courseId', async (req, res) => {
  try {
    const { userId, courseId } = req.params;
    const { status, progress } = req.body;

    const update = {};
    if (typeof status === 'string') update.status = status;
    if (typeof progress === 'number') update.progress = Math.max(0, Math.min(100, progress));

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ success: false, message: 'No updates provided' });
    }

    const updated = await Enrollment.findOneAndUpdate(
      { userId, courseId },
      { $set: update },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Enrollment not found' });
    }

    res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error updating enrollment:', error);
    res.status(500).json({ success: false, message: 'Error updating enrollment' });
  }
});

module.exports = router;