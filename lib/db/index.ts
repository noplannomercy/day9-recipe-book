import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

// Create PostgreSQL connection with connection pooling
const connectionString = process.env.DATABASE_URL!

// Connection pool configuration
const client = postgres(connectionString, {
  max: 10, // Maximum number of connections in the pool
  idle_timeout: 20, // Close idle connections after 20 seconds
  connect_timeout: 10, // Connection timeout in seconds
})

// Export Drizzle instance with schema
export const db = drizzle(client, { schema })
