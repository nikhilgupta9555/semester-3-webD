# Assignment 4: Railway Ticket Booking GraphQL API

A multi-relational GraphQL API built with **Express** and **express-graphql** featuring nested resolvers, enums, seat-availability validation, and GraphiQL.

## Setup & Run
```bash
npm install
npm start
```
Open GraphiQL at `http://localhost:3004/graphql`.

## Schema Highlights
- **Enum `SeatClass`**: `SLEEPER`, `AC_3`, `AC_2`
- **Input `BookingInput`**: `trainId`, `passengerName`, `passengerAge`, `seatClass`
- **Types**: `Train`, `Passenger` (with nested `bookings`), `Booking` (with nested `train` and `passenger`)

## Sample Queries & Mutations
```graphql
# Search trains by route
query {
  searchTrains(source: "Delhi", destination: "Mumbai") {
    id
    trainNumber
    name
    availableSeats
  }
}

# Fetch booking by PNR (sample PNR: PNR100001)
query {
  bookingByPNR(pnr: "PNR100001") {
    pnr
    seatClass
    status
    train {
      trainNumber
      name
      availableSeats
    }
    passenger {
      name
      age
      bookings {
        pnr
        status
      }
    }
  }
}

# Book a ticket (use trainId "T3" to test sold-out error validation)
mutation {
  bookTicket(input: {
    trainId: "T1"
    passengerName: "Rohan Mehta"
    passengerAge: 30
    seatClass: AC_2
  }) {
    pnr
    status
    seatClass
    train {
      name
      availableSeats
    }
    passenger {
      name
      age
    }
  }
}

# Cancel a ticket and restore available seat count
mutation {
  cancelTicket(pnr: "PNR100001") {
    pnr
    status
    train {
      name
      availableSeats
    }
  }
}
```
