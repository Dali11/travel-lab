import { Socket } from "node:net";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export type Database = NodePgDatabase<typeof schema>;

/**
 * Node allows 250 ms per address by default, then moves to the next one. Slow or
 * distant links to the database often need longer, so every address is dropped
 * and the connection fails. This socket waits for one address instead.
 */
function patientSocket(): Socket {
  const socket = new Socket();
  const connect = socket.connect.bind(socket) as (options: object) => Socket;
  socket.connect = ((port: number, host: string) =>
    connect({ port, host, autoSelectFamily: false })) as Socket["connect"];
  return socket;
}

let pool: Pool | null = null;
let handle: Database | null = null;

export function getDb(): Database {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL is not set. Add a PostgreSQL connection string to .env.local.",
    );
  }

  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      connectionTimeoutMillis: 20000,
      idleTimeoutMillis: 30000,
      stream: patientSocket,
    });
    // Without a listener, a connection the database closes while idle stops the server.
    pool.on("error", (error) => console.error("Idle database connection closed:", error.message));
  }

  if (!handle) {
    handle = drizzle(pool, { schema });
  }

  return handle;
}

export const isDbConfigured = () => Boolean(process.env.DATABASE_URL);
