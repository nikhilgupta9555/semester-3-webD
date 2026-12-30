// Experiment 9: REST API using Express and MongoDB (studentDB.students)
//   POST   /students      - Add a new student
//   GET    /students      - Retrieve all students
//   GET    /students/:id  - Retrieve a single student by ID
//   PUT    /students/:id  - Update a student by ID
//   DELETE /students/:id  - Delete a student by ID

const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const PORT = process.env.PORT || 3009;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = 'studentDB';
const COLLECTION_NAME = 'students';

const app = express();
app.use(express.json());

let client;
let studentsCollection;

// Helper to validate MongoDB ObjectId strings
function toObjectId(id) {
  if (!ObjectId.isValid(id)) return null;
  return new ObjectId(id);
}

// Root route listing available endpoints
app.get('/', (req, res) => {
  res.json({
    message: 'Student REST API (Express + MongoDB)',
    database: `${DB_NAME}.${COLLECTION_NAME}`,
    endpoints: [
      'POST   /students',
      'GET    /students',
      'GET    /students/:id',
      'PUT    /students/:id',
      'DELETE /students/:id',
    ],
  });
});

// POST /students - Add a new student
app.post('/students', async (req, res) => {
  try {
    const { name, age, course, grade } = req.body;
    if (!name || age === undefined) {
      return res.status(400).json({ error: 'Fields "name" and "age" are required' });
    }

    const parsedAge = Number(age);
    if (Number.isNaN(parsedAge) || parsedAge <= 0) {
      return res.status(400).json({ error: 'Field "age" must be a positive number' });
    }

    const newStudent = {
      name,
      age: parsedAge,
      ...(course !== undefined && { course }),
      ...(grade !== undefined && { grade }),
    };

    const result = await studentsCollection.insertOne(newStudent);
    res.status(201).json({
      message: 'Student added successfully',
      student: { _id: result.insertedId, ...newStudent },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add student', details: err.message });
  }
});

// GET /students - Retrieve all students
app.get('/students', async (req, res) => {
  try {
    const students = await studentsCollection.find().toArray();
    res.status(200).json(students);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch students', details: err.message });
  }
});

// GET /students/:id - Retrieve a single student by ID
app.get('/students/:id', async (req, res) => {
  try {
    const objectId = toObjectId(req.params.id);
    if (!objectId) {
      return res.status(400).json({ error: 'Invalid student ID format' });
    }

    const student = await studentsCollection.findOne({ _id: objectId });
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.status(200).json(student);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch student', details: err.message });
  }
});

// PUT /students/:id - Update a student by ID
app.put('/students/:id', async (req, res) => {
  try {
    const objectId = toObjectId(req.params.id);
    if (!objectId) {
      return res.status(400).json({ error: 'Invalid student ID format' });
    }

    const { name, age, course, grade } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (course !== undefined) updates.course = course;
    if (grade !== undefined) updates.grade = grade;
    if (age !== undefined) {
      const parsedAge = Number(age);
      if (Number.isNaN(parsedAge) || parsedAge <= 0) {
        return res.status(400).json({ error: 'Field "age" must be a positive number' });
      }
      updates.age = parsedAge;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'Provide at least one field to update' });
    }

    const updatedStudent = await studentsCollection.findOneAndUpdate(
      { _id: objectId },
      { $set: updates },
      { returnDocument: 'after' }
    );

    if (!updatedStudent) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.status(200).json({
      message: 'Student updated successfully',
      student: updatedStudent,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update student', details: err.message });
  }
});

// DELETE /students/:id - Delete a student by ID
app.delete('/students/:id', async (req, res) => {
  try {
    const objectId = toObjectId(req.params.id);
    if (!objectId) {
      return res.status(400).json({ error: 'Invalid student ID format' });
    }

    const result = await studentsCollection.deleteOne({ _id: objectId });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.status(200).json({
      message: 'Student deleted successfully',
      deletedId: req.params.id,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete student', details: err.message });
  }
});

// 404 fallback
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

async function startServer() {
  try {
    client = new MongoClient(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    await client.connect();
    studentsCollection = client.db(DB_NAME).collection(COLLECTION_NAME);
    console.log(`Connected to MongoDB (${DB_NAME}.${COLLECTION_NAME})`);

    const server = app.listen(PORT, () => {
      console.log(`Student REST API running at http://localhost:${PORT}/students`);
    });

    const shutdown = async () => {
      console.log('\nShutting down gracefully...');
      server.close();
      await client.close();
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
