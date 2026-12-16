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

  // Try local MongoDB first with a short timeout; if unavailable, start mongodb-memory-server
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

  const { MongoMemoryServer } = await import("mongodb-memory-server");
  const mongod = await MongoMemoryServer.create({
    binary: { version: "8.0.4" },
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
