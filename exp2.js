// Experiment 2: Perform CRUD operations on files using the fs module

const fs = require('fs').promises;
const path = require('path');

const filePath = path.join(__dirname, 'sample.txt');

async function runFileCRUD() {
  try {
    // 1. CREATE: Write initial content to a new file
    console.log('=== CREATE ===');
    await fs.writeFile(filePath, 'Line 1: Hello from Node.js fs module!\n', 'utf8');
    console.log(`Created file: ${filePath}`);

    // 2. READ: Read the contents of the file
    console.log('\n=== READ (Initial) ===');
    const initialContent = await fs.readFile(filePath, 'utf8');
    console.log(initialContent.trim());

    // 3. UPDATE: Append additional data to the existing file
    console.log('\n=== UPDATE (Append) ===');
    await fs.appendFile(filePath, 'Line 2: This line was appended during the Update step.\n', 'utf8');
    console.log('Appended new content to file.');

    // Read again to confirm update
    console.log('\n=== READ (After Update) ===');
    const updatedContent = await fs.readFile(filePath, 'utf8');
    console.log(updatedContent.trim());

    // 4. DELETE: Remove the file
    console.log('\n=== DELETE ===');
    await fs.unlink(filePath);
    console.log(`Deleted file: ${filePath}`);

    // Confirm file no longer exists
    try {
      await fs.access(filePath);
      console.log('File still exists.');
    } catch {
      console.log('Verified: file no longer exists.');
    }
  } catch (err) {
    console.error('Error performing file CRUD operations:', err.message);
  }
}

runFileCRUD();
