# Node.js, Express, GraphQL & MongoDB Experiments

A clean collection of 10 individual backend development experiments covering Node.js core modules, Express.js, GraphQL, REST APIs, and MongoDB CRUD operations.

## Folder Structure

```text
Experiments/
├── exp1.js          # Custom EventEmitter, DOM-like events & event loop demo
├── exp2.js          # File CRUD operations using fs.promises
├── exp3.js          # Basic HTTP server with headers and status code
├── exp4.js          # GraphQL API using express-graphql
├── exp5.js          # GET, POST, PUT, DELETE routes in pure Node.js
├── exp6.js          # Express.js server serving HTML files via fs
├── exp7.js          # MongoDB setup (studentDB.students collection)
├── exp8.js          # MongoDB CRUD (insert 5, find >20, $set, delete)
├── exp9.js          # REST API using Express & MongoDB
├── exp10.js         # GitHub readiness check (README, .gitignore, tree, Git)
├── views/
│   ├── home.html    # Served at /
│   ├── about.html   # Served at /about
│   └── contact.html # Served at /contact
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB](https://www.mongodb.com/try/download/community) running locally at `mongodb://127.0.0.1:27017` (or provide a MongoDB Atlas connection string via `MONGO_URI`)

## Setup

```bash
npm install
```

*(On Windows PowerShell, if `npm.ps1` is blocked by execution policy, use `npm.cmd install`.)*

Optional environment variables:
- `MONGO_URI` — MongoDB connection URI (defaults to `mongodb://127.0.0.1:27017`)
- `PORT` — Override the default port for server experiments

## Experiments & Usage

| Exp. | File | Description | Command |
| :--- | :--- | :--- | :--- |
| 1 | `exp1.js` | Custom `EventEmitter` (`greet` / `exit`), DOM-like event handling, and event loop visualization (`process.nextTick`, `Promise.then`, `setTimeout`, `setImmediate`). | `node exp1.js` |
| 2 | `exp2.js` | Perform Create, Read, Update, and Delete operations on a file using the `fs` module. | `node exp2.js` |
| 3 | `exp3.js` | Basic HTTP server using `http.createServer()` returning `"Hello World"`, status code `200`, and custom headers (`http://localhost:3000`). | `node exp3.js` |
| 4 | `exp4.js` | Basic GraphQL API using `express-graphql` with GraphiQL enabled (`http://localhost:4000/graphql`). | `node exp4.js` |
| 5 | `exp5.js` | Pure Node.js HTTP server handling `GET`, `POST`, `PUT`, and `DELETE` on `/items` (`http://localhost:5000`). | `node exp5.js` |
| 6 | `exp6.js` | Express.js server serving separate HTML files from `views/` via `fs` at `/`, `/about`, and `/contact` (`http://localhost:3006`). | `node exp6.js` |
| 7 | `exp7.js` | Creates database `studentDB` and collection `students` in MongoDB. | `node exp7.js` |
| 8 | `exp8.js` | Inserts 5 student records, finds students older than 20, updates one student's age with `$set`, and deletes one student. | `node exp8.js` |
| 9 | `exp9.js` | Express + MongoDB REST API for `studentDB.students` (`http://localhost:3009`). | `node exp9.js` |
| 10 | `exp10.js` | Verifies `README.md`, `.gitignore`, clean folder structure, Git status, and prints GitHub push commands. | `node exp10.js` |

## Experiment 9 API Endpoints (`http://localhost:3009`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/students` | Add a new student (`{ "name": "Priya", "age": 22, "course": "CS", "grade": "A" }`) |
| `GET` | `/students` | Retrieve all students |
| `GET` | `/students/:id` | Retrieve a single student by MongoDB `_id` |
| `PUT` | `/students/:id` | Update a student's fields by MongoDB `_id` |
| `DELETE` | `/students/:id` | Delete a student by MongoDB `_id` |

### Example Requests

```bash
# Add a student
curl -X POST http://localhost:3009/students \
  -H "Content-Type: application/json" \
  -d '{"name":"Priya","age":22,"course":"CS","grade":"A"}'

# Get all students
curl http://localhost:3009/students

# Update a student by ID
curl -X PUT http://localhost:3009/students/<STUDENT_ID> \
  -H "Content-Type: application/json" \
  -d '{"age":23}'

# Delete a student by ID
curl -X DELETE http://localhost:3009/students/<STUDENT_ID>
```

## Experiment 10: Push to GitHub

1. Create a new empty repository on GitHub (do not initialize with README or `.gitignore`).
2. Link and push this repository:

```bash
git add .
git commit -m "Complete Node.js, Express, GraphQL, and MongoDB experiments"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```
