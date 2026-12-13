import mongoose from 'mongoose';
import type { Request, Response } from 'express';
import app from '../src/app';
import config from '../src/app/config';

type CachedMongoose = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalWithMongoose = globalThis as typeof globalThis & {
  __electroMongooseCache?: CachedMongoose;
};

const cached: CachedMongoose =
  globalWithMongoose.__electroMongooseCache || {
    conn: null,
    promise: null,
  };

globalWithMongoose.__electroMongooseCache = cached;

async function connectDB() {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!config.database_url) {
    throw new Error('DATABASE_URL environment variable is missing.');
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(config.database_url, {
        bufferCommands: false,
      })
      .then((m) => m)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

export default async function handler(req: Request, res: Response) {
  await connectDB();
  return app(req, res);
}
