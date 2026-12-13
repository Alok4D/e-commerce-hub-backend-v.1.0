/* eslint-disable no-console */
import { Server } from 'http';
import mongoose from 'mongoose';
import app from './app';
import config from './app/config';
import seedAdmin from './app/DB/seedAdmin';
import { seedStorefront } from './app/DB/seedStorefront';

let server: Server;

async function main() {
  try {
    await mongoose.connect(config.database_url as string);
    console.log('Connected to MongoDB Atlas successfully.');

    await seedAdmin();
    await seedStorefront();

    server = app.listen(config.port, () => {
      console.log(
        `Electro E-Commerce Hub backend is listening on port ${config.port}`,
      );
    });
  } catch (err) {
    console.error('Failed to start server:', err);
  }
}

main();

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection detected, shutting down...', reason);
  if (server) {
    server.close(() => {
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception detected, shutting down...', err);
  process.exit(1);
});
