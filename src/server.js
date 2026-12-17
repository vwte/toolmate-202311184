'use strict';

const { connectMongo } = require('./db/mongo');
const { createStore } = require('./db/store');
const { createApp } = require('./app');

async function main() {
  const url = process.env.MONGO_URL || 'mongodb://localhost:27017';
  const dbName = process.env.MONGO_DB || 'toolmate';
  const port = Number(process.env.PORT || 3000);
  const { db, close } = await connectMongo(url, dbName);
  const store = createStore(db);
  const server = createApp(store).listen(port, () => console.log(`ToolMate API on port ${port}`));
  const shutdown = () => server.close(() => close().then(() => process.exit(0)));
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => {
  console.error('Failed to start', err.message);
  process.exit(1);
});
