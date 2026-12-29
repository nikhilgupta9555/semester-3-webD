const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const {
  GraphQLSchema,
  GraphQLObjectType,
  GraphQLInputObjectType,
  GraphQLEnumType,
  GraphQLList,
  GraphQLNonNull,
  GraphQLString,
  GraphQLInt,
  GraphQLID,
  GraphQLError,
} = require('graphql');

const app = express();
const PORT = process.env.PORT || 3004;

// ---------------- In-Memory Data Store ----------------
const trains = [
  {
    id: 'T1',
    trainNumber: '12952',
    name: 'Mumbai Rajdhani Express',
    source: 'Delhi',
    destination: 'Mumbai',
    availableSeats: 5,
  },
  {
    id: 'T2',
    trainNumber: '12302',
    name: 'Howrah Rajdhani Express',
    source: 'Delhi',
    destination: 'Kolkata',
    availableSeats: 3,
  },
  {
    id: 'T3',
    trainNumber: '12002',
    name: 'Bhopal Shatabdi Express',
    source: 'Delhi',
    destination: 'Bhopal',
    availableSeats: 0, // Useful for testing sold-out validation immediately
  },
  {
    id: 'T4',
    trainNumber: '12627',
    name: 'Karnataka Express',
    source: 'Bengaluru',
    destination: 'Delhi',
    availableSeats: 8,
  },
  {
    id: 'T5',
    trainNumber: '12138',
    name: 'Punjab Mail',
    source: 'Mumbai',
    destination: 'Delhi',
    availableSeats: 4,
  },
];

const passengers = [
  { id: 'P1', name: 'Aarav Sharma', age: 28 },
  { id: 'P2', name: 'Priya Verma', age: 24 },
];

const bookings = [
  {
    pnr: 'PNR100001',
    trainId: 'T1',
    passengerId: 'P1',
    seatClass: 'AC_3',
    status: 'CONFIRMED',
  },
  {
    pnr: 'PNR100002',
    trainId: 'T2',
    passengerId: 'P2',
    seatClass: 'AC_2',
    status: 'CONFIRMED',
  },
];

let nextPassengerSeq = 3;
let nextPnrSeq = 100003;

function createAppError(message, code) {
  return new GraphQLError(message, undefined, undefined, undefined, undefined, undefined, { code });
}

function generatePNR() {
  return `PNR${nextPnrSeq++}`;
}

// ---------------- GraphQL Types & Enums ----------------
const SeatClassEnum = new GraphQLEnumType({
  name: 'SeatClass',
  description: 'Available railway ticket travel classes',
  values: {
    SLEEPER: { value: 'SLEEPER' },
    AC_3: { value: 'AC_3' },
    AC_2: { value: 'AC_2' },
  },
});

const TrainType = new GraphQLObjectType({
  name: 'Train',
  description: 'Represents a railway train and its live seat availability',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    trainNumber: { type: new GraphQLNonNull(GraphQLString) },
    name: { type: new GraphQLNonNull(GraphQLString) },
    source: { type: new GraphQLNonNull(GraphQLString) },
    destination: { type: new GraphQLNonNull(GraphQLString) },
    availableSeats: { type: new GraphQLNonNull(GraphQLInt) },
  }),
});

const BookingType = new GraphQLObjectType({
  name: 'Booking',
  description: 'Represents a railway ticket booking with nested train and passenger data',
  fields: () => ({
    pnr: { type: new GraphQLNonNull(GraphQLString) },
    seatClass: { type: new GraphQLNonNull(SeatClassEnum) },
    status: { type: new GraphQLNonNull(GraphQLString) },
    train: {
      type: new GraphQLNonNull(TrainType),
      resolve: (booking) => trains.find((t) => t.id === booking.trainId),
    },
    passenger: {
      type: new GraphQLNonNull(PassengerType),
      resolve: (booking) => passengers.find((p) => p.id === booking.passengerId),
    },
  }),
});

const PassengerType = new GraphQLObjectType({
  name: 'Passenger',
  description: 'Represents a railway passenger and their list of bookings',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    name: { type: new GraphQLNonNull(GraphQLString) },
    age: { type: new GraphQLNonNull(GraphQLInt) },
    bookings: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(BookingType))),
      resolve: (passenger) => bookings.filter((b) => b.passengerId === passenger.id),
    },
  }),
});

const BookingInputType = new GraphQLInputObjectType({
  name: 'BookingInput',
  description: 'Input payload for creating a railway ticket booking',
  fields: {
    trainId: { type: new GraphQLNonNull(GraphQLID) },
    passengerName: { type: new GraphQLNonNull(GraphQLString) },
    passengerAge: { type: new GraphQLNonNull(GraphQLInt) },
    seatClass: { type: new GraphQLNonNull(SeatClassEnum) },
  },
});

// ---------------- Root Query ----------------
const RootQueryType = new GraphQLObjectType({
  name: 'Query',
  fields: {
    searchTrains: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(TrainType))),
      description: 'Filter trains by source and destination and check live available seats',
      args: {
        source: { type: GraphQLString },
        destination: { type: GraphQLString },
      },
      resolve: (_, { source, destination }) => {
        return trains.filter((train) => {
          const matchesSource =
            !source || train.source.toLowerCase().includes(source.trim().toLowerCase());
          const matchesDestination =
            !destination ||
            train.destination.toLowerCase().includes(destination.trim().toLowerCase());
          return matchesSource && matchesDestination;
        });
      },
    },

    bookingByPNR: {
      type: BookingType,
      description: 'Fetch nested ticket, train, and passenger details by PNR',
      args: {
        pnr: { type: new GraphQLNonNull(GraphQLString) },
      },
      resolve: (_, { pnr }) => {
        const normalizedPnr = pnr.trim().toUpperCase();
        const booking = bookings.find((b) => b.pnr.toUpperCase() === normalizedPnr);
        if (!booking) {
          throw createAppError(`No booking found for PNR '${pnr}'.`, 'BOOKING_NOT_FOUND');
        }
        return booking;
      },
    },

    // Convenience queries for inspecting all records in GraphiQL
    trains: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(TrainType))),
      description: 'List all available trains',
      resolve: () => trains,
    },
    passengers: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(PassengerType))),
      description: 'List all passengers with their nested bookings',
      resolve: () => passengers,
    },
    bookings: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(BookingType))),
      description: 'List all bookings with nested train and passenger details',
      resolve: () => bookings,
    },
  },
});

// ---------------- Root Mutation ----------------
const RootMutationType = new GraphQLObjectType({
  name: 'Mutation',
  fields: {
    bookTicket: {
      type: new GraphQLNonNull(BookingType),
      description: 'Validate seat availability, deduct a seat, and generate a PNR',
      args: {
        input: { type: new GraphQLNonNull(BookingInputType) },
      },
      resolve: (_, { input }) => {
        const { trainId, passengerName, passengerAge, seatClass } = input;

        const trimmedName = passengerName.trim();
        if (!trimmedName) {
          throw createAppError('Passenger name cannot be empty.', 'INVALID_PASSENGER_NAME');
        }

        if (!Number.isInteger(passengerAge) || passengerAge <= 0 || passengerAge > 120) {
          throw createAppError('Passenger age must be a valid integer between 1 and 120.', 'INVALID_PASSENGER_AGE');
        }

        const train = trains.find((t) => t.id === trainId || t.trainNumber === trainId);
        if (!train) {
          throw createAppError(`Train with ID '${trainId}' not found.`, 'TRAIN_NOT_FOUND');
        }

        if (train.availableSeats <= 0) {
          throw createAppError(
            `Booking failed: Train ${train.trainNumber} (${train.name}) has no available seats.`,
            'NO_SEATS_AVAILABLE'
          );
        }

        // Reuse existing passenger record if name and age match, otherwise create a new one
        let passenger = passengers.find(
          (p) =>
            p.name.toLowerCase() === trimmedName.toLowerCase() && p.age === passengerAge
        );
        if (!passenger) {
          passenger = {
            id: `P${nextPassengerSeq++}`,
            name: trimmedName,
            age: passengerAge,
          };
          passengers.push(passenger);
        }

        // Deduct seat and create booking
        train.availableSeats -= 1;

        const newBooking = {
          pnr: generatePNR(),
          trainId: train.id,
          passengerId: passenger.id,
          seatClass,
          status: 'CONFIRMED',
        };

        bookings.push(newBooking);
        return newBooking;
      },
    },

    cancelTicket: {
      type: new GraphQLNonNull(BookingType),
      description: 'Cancel a confirmed booking and restore its available seat count',
      args: {
        pnr: { type: new GraphQLNonNull(GraphQLString) },
      },
      resolve: (_, { pnr }) => {
        const normalizedPnr = pnr.trim().toUpperCase();
        const booking = bookings.find((b) => b.pnr.toUpperCase() === normalizedPnr);

        if (!booking) {
          throw createAppError(
            `Cancellation failed: Booking with PNR '${pnr}' not found.`,
            'BOOKING_NOT_FOUND'
          );
        }

        if (booking.status === 'CANCELLED') {
          throw createAppError(
            `Booking with PNR '${booking.pnr}' is already cancelled.`,
            'ALREADY_CANCELLED'
          );
        }

        booking.status = 'CANCELLED';

        const train = trains.find((t) => t.id === booking.trainId);
        if (train) {
          train.availableSeats += 1;
        }

        return booking;
      },
    },
  },
});

const schema = new GraphQLSchema({
  query: RootQueryType,
  mutation: RootMutationType,
});

// Redirect root to GraphiQL for convenience
app.get('/', (req, res) => {
  res.redirect('/graphql');
});

app.use(
  '/graphql',
  graphqlHTTP({
    schema,
    graphiql: true,
    customFormatErrorFn: (err) => ({
      message: err.message,
      code: err.originalError?.extensions?.code || err.extensions?.code || 'GRAPHQL_ERROR',
      locations: err.locations,
      path: err.path,
    }),
  })
);

app.listen(PORT, () => {
  console.log(`Railway Ticket Booking GraphQL API running at http://localhost:${PORT}/graphql`);
});
