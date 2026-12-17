'use strict';

const { MongoClient } = require('mongodb');

/** Connects to MongoDB and returns the database handle plus a close function. */
async function connectMongo(url, dbName) {
  const client = new MongoClient(url);
  await client.connect();
  const db = client.db(dbName);
  await db.collection('users').createIndex({ email: 1 }, { unique: true });
  await db.collection('users').createIndex({ token: 1 });
  await db.collection('bookings').createIndex({ toolId: 1 });
  return { db, close: () => client.close() };
}

module.exports = { connectMongo };
