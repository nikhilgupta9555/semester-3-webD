// Experiment 7: Connect to local MongoDB (or Atlas via MONGO_URI)
// and create a new database named "studentDB" with a collection "students".
//
// Equivalent mongosh commands:
//   use studentDB
//   db.createCollection("students")
//   show collections

const { MongoClient } = require('mongodb');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = 'studentDB';
const COLLECTION_NAME = 'students';

async function setupDatabase() {
  const client = new MongoClient(MONGO_URI, { serverSelectionTimeoutMS: 5000 });

  try {
    await client.connect();
    console.log(`Connected to MongoDB at ${MONGO_URI}`);

    const db = client.db(DB_NAME);

    // Create the "students" collection (handles the case where it already exists)
    try {
      await db.createCollection(COLLECTION_NAME);
      console.log(`Created collection "${COLLECTION_NAME}" in database "${DB_NAME}".`);
    } catch (err) {
      if (err.code === 48 || err.codeName === 'NamespaceExists') {
        console.log(`Collection "${COLLECTION_NAME}" already exists in database "${DB_NAME}".`);
      } else {
        throw err;
      }
    }

    // List collections inside studentDB to confirm
    const collections = await db.listCollections().toArray();
    console.log(
      `Collections in "${DB_NAME}":`,
      collections.map((c) => c.name)
    );

    // List databases to confirm studentDB is present
    const { databases } = await client.db().admin().listDatabases();
    console.log(
      'Databases on server:',
      databases.map((d) => d.name)
    );
  } catch (err) {
    console.error('MongoDB Error:', err.message);
    process.exitCode = 1;
  } finally {
    await client.close();
    console.log('MongoDB connection closed.');
  }
}

setupDatabase();
