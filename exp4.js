// Experiment 4: Set up a basic GraphQL API using express-graphql

const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema } = require('graphql');

const PORT = process.env.PORT || 4000;

// Sample in-memory data
const students = [
  { id: '1', name: 'Aarav', age: 21, course: 'Computer Science' },
  { id: '2', name: 'Meera', age: 19, course: 'Data Science' },
];

// Define GraphQL schema
const schema = buildSchema(`
  type Student {
    id: ID!
    name: String!
    age: Int!
    course: String!
  }

  type Query {
    hello: String
    greeting(name: String!): String
    students: [Student]
    student(id: ID!): Student
  }

  type Mutation {
    addStudent(name: String!, age: Int!, course: String!): Student
  }
`);

// Define root resolver functions
const root = {
  hello: () => 'Hello from GraphQL API!',
  greeting: ({ name }) => `Hello, ${name}! Welcome to GraphQL.`,
  students: () => students,
  student: ({ id }) => students.find((s) => s.id === id) || null,
  addStudent: ({ name, age, course }) => {
    const newStudent = {
      id: String(students.length + 1),
      name,
      age,
      course,
    };
    students.push(newStudent);
    return newStudent;
  },
};

const app = express();

// Mount GraphQL endpoint with interactive GraphiQL explorer enabled
app.use(
  '/graphql',
  graphqlHTTP({
    schema,
    rootValue: root,
    graphiql: true,
  })
);

app.get('/', (req, res) => {
  res.redirect('/graphql');
});

app.listen(PORT, () => {
  console.log(`GraphQL API server running at http://localhost:${PORT}/graphql`);
});
