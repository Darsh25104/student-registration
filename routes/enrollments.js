const express = require('express');
const router = express.Router();
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const auth = require('../middleware/auth');

// Enroll in a course
router.post('/', auth, async (req, res) => {
  try {
    const { courseId } = req.body;

    // Check if already enrolled
    const existing = await Enrollment.findOne({ student: req.studentId, course: courseId });
    if (existing) return res.status(400).json({ message: 'Already enrolled in this course' });

    const enrollment = new Enrollment({ student: req.studentId, course: courseId });
    await enrollment.save();

    res.status(201).json({ message: 'Enrolled successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get my enrollments
router.get('/my', auth, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.studentId }).populate('course');
    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Drop a course
router.delete('/:id', auth, async (req, res) => {
  try {
    await Enrollment.findOneAndDelete({ _id: req.params.id, student: req.studentId });
    res.json({ message: 'Enrollment dropped' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;