import { pool } from "../db/pool.ts";
import type { User, UserRow, CreateUserInput, UpdateUserInput } from "../types/index.ts";

function toUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    createdAt: row.created_at.toISOString(),
  };
}

export async function findAllUsers(): Promise<User[]> {
  const result = await pool.query<UserRow>(
    "SELECT id, email, display_name, created_at FROM users ORDER BY id ASC",
  );
  return result.rows.map(toUser);
}

export async function findUserById(id: number): Promise<User | null> {
  const result = await pool.query<UserRow>(
    "SELECT id, email, display_name, created_at FROM users WHERE id = $1",
    [id],
  );
  if (result.rows.length === 0) return null;
  return toUser(result.rows[0]);
}

export async function createUser(input: CreateUserInput): Promise<User> {
  const result = await pool.query<UserRow>(
    `INSERT INTO users (email, display_name)
     VALUES ($1, $2)
     RETURNING id, email, display_name, created_at`,
    [input.email, input.displayName],
  );
  return toUser(result.rows[0]);
}

export async function updateUser(
  id: number,
  input: UpdateUserInput,
): Promise<User | null> {
  const fields: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  if (input.email !== undefined) {
    fields.push(`email = $${paramIndex++}`);
    values.push(input.email);
  }
  if (input.displayName !== undefined) {
    fields.push(`display_name = $${paramIndex++}`);
    values.push(input.displayName);
  }

  values.push(id);
  const result = await pool.query<UserRow>(
    `UPDATE users SET ${fields.join(", ")}
     WHERE id = $${paramIndex}
     RETURNING id, email, display_name, created_at`,
    values,
  );
  if (result.rows.length === 0) return null;
  return toUser(result.rows[0]);
}

export async function deleteUser(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM users WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}
