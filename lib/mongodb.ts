import fs from "fs";
import path from "path";
import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  memoryServerStarted?: boolean;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

async function getEffectiveMongoUri(): Promise<string> {
  const configuredUri = process.env.MONGODB_URI;

  // If a remote Atlas / custom URI is provided, try it directly
  if (
    configuredUri &&
    !configuredUri.includes("127.0.0.1") &&
    !configuredUri.includes("localhost")
  ) {
    return configuredUri;
  }

  // Try local MongoDB first with a short timeout; if unavailable, start persistent local MongoDB
  if (configuredUri) {
    try {
      await mongoose.connect(configuredUri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 1200,
      });
      return configuredUri;
    } catch {
      await mongoose.disconnect().catch(() => {});
    }
  }

  // On Vercel serverless, a remote MONGODB_URI (e.g. MongoDB Atlas) is required
  if (process.env.VERCEL) {
    throw new Error(
      "MONGODB_URI is not configured for Vercel. Add a remote MongoDB Atlas URI (mongodb+srv://...) in Vercel Project Settings -> Environment Variables and redeploy."
    );
  }

  const dbPath = path.join(process.cwd(), ".mongodb-data");
  fs.mkdirSync(dbPath, { recursive: true });

  const { MongoMemoryServer } = await import("mongodb-memory-server");
  const mongod = await MongoMemoryServer.create({
    binary: { version: "8.0.4" },
    instance: {
      dbPath,
      storageEngine: "wiredTiger",
    },
  });
  cached.memoryServerStarted = true;
  return mongod.getUri();
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = (async () => {
      const uri = await getEffectiveMongoUri();
      if (mongoose.connection.readyState === 1) {
        return mongoose;
      }
      return mongoose.connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
      });
    })();
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}
