const mongoose = require('mongoose');
const Student = require('../models/Student');

// Helper: validate MongoDB ObjectId format
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// POST /students - Add a new student record (201 Created)
const createStudent = async (req, res) => {
  try {
    const { name, email, age, course, enrollmentDate } = req.body || {};

    // Check for duplicate email before inserting for a clear error response
    if (email) {
      const existing = await Student.findOne({ email: String(email).trim().toLowerCase() });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `A student with email '${email}' already exists.`,
        });
      }
    }

    const student = await Student.create({
      name,
      email,
      age,
      course,
      ...(enrollmentDate !== undefined ? { enrollmentDate } : {}),
    });

    res.status(201).json({
      success: true,
      message: 'Student record created successfully.',
      data: student,
    });
  } catch (error) {
    // Handle MongoDB unique index duplicate key error (race-condition safeguard)
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue || {})[0] || 'email';
      return res.status(400).json({
        success: false,
        message: `Duplicate value for '${field}': '${error.keyValue[field]}' already exists.`,
      });
    }

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: messages[0],
        errors: messages,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create student record.',
      error: error.message,
    });
  }
};

// GET /students - Get all students (with optional query ?minAge=20)
const getAllStudents = async (req, res) => {
  try {
    const filter = {};

    if (req.query.minAge !== undefined && req.query.minAge !== '') {
      const minAge = Number(req.query.minAge);
      if (Number.isNaN(minAge) || minAge < 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid minAge query parameter '${req.query.minAge}'. Must be a non-negative number.`,
        });
      }
      filter.age = { $gte: minAge };
    }

    const students = await Student.find(filter).sort({ enrollmentDate: -1 });

    res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve student records.',
      error: error.message,
    });
  }
};

// GET /students/:id - Fetch a student by ID (404 if not found)
const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid MongoDB ObjectId '${id}'.`,
      });
    }

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: `Student with ID '${id}' not found.`,
      });
    }

    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve student record.',
      error: error.message,
    });
  }
};

// PUT /students/:id - Update a student's age or details (using $set)
const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid MongoDB ObjectId '${id}'.`,
      });
    }

    const allowedFields = ['name', 'email', 'age', 'course', 'enrollmentDate'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body && req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: `Provide at least one field to update (${allowedFields.join(', ')}).`,
      });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({
        success: false,
        message: `Cannot update. Student with ID '${id}' not found.`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Student record updated successfully.',
      data: updatedStudent,
    });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue || {})[0] || 'email';
      return res.status(400).json({
        success: false,
        message: `Duplicate value for '${field}': '${error.keyValue[field]}' already exists.`,
      });
    }

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: messages[0],
        errors: messages,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to update student record.',
      error: error.message,
    });
  }
};

// DELETE /students/:id - Delete a student from the database
const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid MongoDB ObjectId '${id}'.`,
      });
    }

    const deletedStudent = await Student.findByIdAndDelete(id);

    if (!deletedStudent) {
      return res.status(404).json({
        success: false,
        message: `Cannot delete. Student with ID '${id}' not found.`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Student record deleted successfully.',
      data: deletedStudent,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete student record.',
      error: error.message,
    });
  }
};

module.exports = {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
