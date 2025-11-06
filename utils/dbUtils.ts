import 'dotenv/config';
import { Pool, PoolClient } from 'pg';
//https://console.neon.tech/app/projects/ancient-math-97318784/branches/br-icy-hat-a41y5ncn/sql-editor?database=neondb
// ✅ Use your Neon or local connection string
const CONNECTION_STRING =
  process.env.PG_CONNECTION_STRING ||
  'postgresql://neondb_owner:npg_yp1uxZ4vzsQG@ep-odd-hill-adqjtjsq-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

// ✅ Neon (and most hosted PostgreSQLs) require SSL
const pool = new Pool({
  connectionString: CONNECTION_STRING,
  ssl: {
    rejectUnauthorized: false, // required for Neon, Supabase, etc.
  },
});

// ✅ Ensure the users table exists
async function ensureUsersTable(client?: PoolClient): Promise<void> {
  const runner = client ?? pool;

  // Ensure the schema exists (someone probably dropped it)
  await runner.query(`CREATE SCHEMA IF NOT EXISTS public;`);

  // Create the table in that schema
  await runner.query(`
    CREATE TABLE IF NOT EXISTS public.users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      age INT
    );
  `);
}

// ---------- Types ----------
export type NewUser = {
  name: string;
  email: string;
  age?: number;
};

export type User = {
  id: number;
  name: string;
  email: string;
  age: number | null;
};

// ---------- CRUD Functions ----------

// ✅ Create user
export async function createUser(userData: NewUser): Promise<User> {
  await ensureUsersTable();
  const { name, email, age } = userData;
  const result = await pool.query<User>(
    `
    INSERT INTO public.users (name, email, age)
    VALUES ($1, $2, $3)
    RETURNING id, name, email, age
    `,
    [name, email, age ?? null]
  );
  return result.rows[0];
}

// ✅ Read user by ID
export async function getUserById(id: number): Promise<User | null> {
  await ensureUsersTable();
  const result = await pool.query<User>(
    `SELECT id, name, email, age FROM public.users WHERE id = $1`,
    [id]
  );
  return result.rows[0] ?? null;
}

// ✅ Update user
export async function updateUser(
  id: number,
  data: Partial<Pick<User, 'name' | 'email' | 'age'>>
): Promise<User | null> {
  await ensureUsersTable();
  const fields = Object.keys(data) as (keyof typeof data)[];
  if (fields.length === 0) {
    return getUserById(id);
  }

  const setClauses: string[] = [];
  const params: unknown[] = [];
  let paramIndex = 1;

  for (const key of fields) {
    setClauses.push(`${key} = $${paramIndex++}`);
    params.push((data as Record<string, unknown>)[key]!);
  }
  params.push(id);

  const result = await pool.query<User>(
    `
    UPDATE public.users
    SET ${setClauses.join(', ')}
    WHERE id = $${paramIndex}
    RETURNING id, name, email, age
    `,
    params
  );

  return result.rows[0] ?? null;
}

// ✅ Delete user
export async function deleteUser(id: number): Promise<boolean> {
  await ensureUsersTable();
  const result = await pool.query(`DELETE FROM public.users WHERE id = $1`, [id]);
  return (result.rowCount ?? 0) > 0;
}

// ✅ Safely close pool after tests
export async function closeDbPool(): Promise<void> {
  await pool.end();
}

// ✅ Run arbitrary queries in a managed transaction
export async function withDb<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await ensureUsersTable(client);
    return await fn(client);
  } finally {
    client.release();
  }
}