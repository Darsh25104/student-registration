const mongoose = require('mongoose');
require('dotenv').config();

const Course = require('./models/Course');

const courses = [
  {
    courseCode: 'CS101',
    courseName: 'Introduction to Programming',
    instructor: 'Dr. Sharma',
    credits: 4,
    seats: 60
  },
  {
    courseCode: 'CS102',
    courseName: 'Data Structures & Algorithms',
    instructor: 'Dr. Mehta',
    credits: 4,
    seats: 55
  },
  {
    courseCode: 'CS103',
    courseName: 'Database Management Systems',
    instructor: 'Dr. Patel',
    credits: 3,
    seats: 50
  },
  {
    courseCode: 'CS104',
    courseName: 'Web Development',
    instructor: 'Dr. Joshi',
    credits: 3,
    seats: 45
  },
  {
    courseCode: 'CS105',
    courseName: 'Operating Systems',
    instructor: 'Dr. Verma',
    credits: 4,
    seats: 60
  },
  {
    courseCode: 'CS106',
    courseName: 'Computer Networks',
    instructor: 'Dr. Singh',
    credits: 3,
    seats: 50
  },
  {
    courseCode: 'MA101',
    courseName: 'Engineering Mathematics',
    instructor: 'Dr. Gupta',
    credits: 4,
    seats: 70
  },
  {
    courseCode: 'MA102',
    courseName: 'Discrete Mathematics',
    instructor: 'Dr. Rao',
    credits: 3,
    seats: 55
  }
];

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('MongoDB connected');

    await Course.deleteMany(); // clears old courses first
    await Course.insertMany(courses);

    console.log('✅ Courses added successfully!');
    process.exit();
  })
  .catch(err => {
    console.error('Error:', err.message);
    process.exit(1);
  });