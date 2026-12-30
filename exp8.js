// Experiment 8: Perform operations on studentDB.students collection:
//   1. Insert 5 student records
//   2. Find all students older than 20
//   3. Update a student's age using $set
//   4. Delete one student
//
// Equivalent mongosh commands:
//   use studentDB
//   db.students.insertMany([ ...5 records... ])
//   db.students.find({ age: { $gt: 20 } })
//   db.students.updateOne({ name: "Aarav" }, { $set: { age: 21 } })
//   db.students.deleteOne({ name: "Diya" })

const { MongoClient } = require('mongodb');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = 'studentDB';
const COLLECTION_NAME = 'students';

async function runStudentOperations() {
  const client = new MongoClient(MONGO_URI, { serverSelectionTimeoutMS: 5000 });

  try {
    await client.connect();
    console.log(`Connected to MongoDB at ${MONGO_URI}`);

    const db = client.db(DB_NAME);
    const students = db.collection(COLLECTION_NAME);

    // 1. Insert 5 student records
    console.log('\n=== 1. Insert 5 Student Records ===');
    const studentRecords = [
      { name: 'Aarav', age: 19, course: 'Computer Science', grade: 'A' },
      { name: 'Diya', age: 22, course: 'Information Technology', grade: 'B+' },
      { name: 'Kabir', age: 24, course: 'Data Science', grade: 'A' },
      { name: 'Meera', age: 20, course: 'Electronics', grade: 'A-' },
      { name: 'Rohan', age: 21, course: 'Mechanical Engineering', grade: 'B' },
    ];
    const insertResult = await students.insertMany(studentRecords);
    console.log(`Inserted ${insertResult.insertedCount} student records.`);

    // 2. Find all students older than 20
    console.log('\n=== 2. Find Students Older Than 20 ===');
    const olderStudents = await students.find({ age: { $gt: 20 } }).toArray();
    console.table(
      olderStudents.map(({ name, age, course, grade }) => ({ name, age, course, grade }))
    );

    // 3. Update a student's age using $set
    console.log('\n=== 3. Update Student Age Using $set ===');
    const updateResult = await students.updateOne(
      { name: 'Aarav' },
      { $set: { age: 21 } }
    );
    console.log(
      `Matched: ${updateResult.matchedCount}, Modified: ${updateResult.modifiedCount}`
    );
    const updatedAarav = await students.findOne({ name: 'Aarav' });
    console.log('Updated record:', updatedAarav);

    // 4. Delete one student
    console.log('\n=== 4. Delete One Student ===');
    const deleteResult = await students.deleteOne({ name: 'Diya' });
    console.log(`Deleted count: ${deleteResult.deletedCount} (removed "Diya")`);

    // Display final remaining records
    console.log('\n=== Final Records in studentDB.students ===');
    const remaining = await students.find().toArray();
    console.table(
      remaining.map(({ name, age, course, grade }) => ({ name, age, course, grade }))
    );
  } catch (err) {
    console.error('MongoDB Error:', err.message);
    process.exitCode = 1;
  } finally {
    await client.close();
    console.log('\nMongoDB connection closed.');
  }
}

runStudentOperations();
