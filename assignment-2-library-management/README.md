# Assignment 2: Library Management System

A full-stack Library Management System built with **HTML**, **CSS**, **JavaScript**, **Node.js**, and **Express.js**. All CRUD operations are performed directly through the web interface.

## Setup & Run
```bash
npm install
npm start
```
Open `http://localhost:3002` in your browser.

## Features
- View all books with live KPI counts (Total, Available, Borrowed, Categories)
- Search by title, author, ISBN, or category and filter by category/status
- Add a new book (`POST /api/books`)
- Edit existing book details (`PUT /api/books/:id`)
- Delete a book (`DELETE /api/books/:id`)
- Responsive modern UI with validation and toast notifications

## Project Structure
```text
assignment-2-library-management/
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── server.js
├── package.json
└── README.md
```
