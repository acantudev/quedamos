// lib/db/index.ts
// src/lib/db/index.ts
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

// 1. Create the postgres client
const client = postgres(process.env.DATABASE_URL!, { prepare: false })

// 2. Initialize drizzle with the schema for type-safety
export const db = drizzle(client, { schema })
