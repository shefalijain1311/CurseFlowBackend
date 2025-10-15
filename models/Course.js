const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  instructor: {
    type: String,
    required: true,
    trim: true
  },
  duration: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    default: 'General'
  },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  // Coursera-like presentation fields
  imageUrl: {
    type: String,
    default: ''
  },
  partner: {
    type: String,
    default: ''
  },
  partnerLogoUrl: {
    type: String,
    default: ''
  },
  rating: {
    type: Number,
    default: 0
  },
  numReviews: {
    type: Number,
    default: 0
  },
  skills: {
    type: [String],
    default: []
  },
  isSpecialization: {
    type: Boolean,
    default: false
  },
  badgeText: {
    type: String,
    default: ''
  },
  details: {
    about: { type: String, default: '' },
    outcomes: { type: [String], default: [] },
    courses: {
      type: [
        new mongoose.Schema({
          title: { type: String, required: true },
          description: { type: String, default: '' },
          duration: { type: String, default: '' }
        }, { _id: false })
      ],
      default: []
    },
    testimonials: {
      type: [
        new mongoose.Schema({
          name: { type: String, required: true },
          role: { type: String, default: '' },
          quote: { type: String, required: true }
        }, { _id: false })
      ],
      default: []
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Course', courseSchema);