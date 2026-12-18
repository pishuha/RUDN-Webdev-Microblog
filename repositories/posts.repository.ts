import { pool } from "../db/pool.ts";
import type {
  Post,
  PostRow,
  CreatePostInput,
  UpdatePostInput,
  PostFilters,
} from "../types/index.ts";

function toPost(row: PostRow): Post {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    author: {
      id: row.author_id,
      displayName: row.author_display_name,
    },
    commentsCount: Number(row.comments_count),
    createdAt: row.created_at.toISOString(),
  };
}

const SORT_MAP: Record<PostFilters["sort"], string> = {
  new: "p.created_at DESC, p.id DESC",
  old: "p.created_at ASC, p.id ASC",
  title: "p.title ASC, p.id ASC",
};

export async function findPosts(filters: PostFilters): Promise<Post[]> {
  const conditions: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  if (filters.authorId !== undefined) {
    conditions.push(`p.author_id = $${paramIndex++}`);
    values.push(filters.authorId);
  }

  if (filters.q !== undefined && filters.q.trim().length > 0) {
    conditions.push(`p.title ILIKE $${paramIndex++}`);
    values.push(`%${filters.q.trim()}%`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const orderBy = SORT_MAP[filters.sort];
  const offset = (filters.page - 1) * filters.limit;

  values.push(filters.limit, offset);
  const limitParam = paramIndex++;
  const offsetParam = paramIndex++;

  const result = await pool.query<PostRow>(
    `SELECT p.id, p.title, p.body, p.author_id,
            u.display_name AS author_display_name,
            COUNT(c.id) AS comments_count,
            p.created_at
     FROM posts p
     JOIN users u ON u.id = p.author_id
     LEFT JOIN comments c ON c.post_id = p.id
     ${whereClause}
     GROUP BY p.id, u.display_name
     ORDER BY ${orderBy}
     LIMIT $${limitParam} OFFSET $${offsetParam}`,
    values,
  );

  return result.rows.map(toPost);
}

export async function findPostById(id: number): Promise<Post | null> {
  const result = await pool.query<PostRow>(
    `SELECT p.id, p.title, p.body, p.author_id,
            u.display_name AS author_display_name,
            COUNT(c.id) AS comments_count,
            p.created_at
     FROM posts p
     JOIN users u ON u.id = p.author_id
     LEFT JOIN comments c ON c.post_id = p.id
     WHERE p.id = $1
     GROUP BY p.id, u.display_name`,
    [id],
  );
  if (result.rows.length === 0) return null;
  return toPost(result.rows[0]);
}

export async function createPost(input: CreatePostInput): Promise<Post> {
  const result = await pool.query<PostRow>(
    `WITH inserted AS (
       INSERT INTO posts (title, body, author_id)
       VALUES ($1, $2, $3)
       RETURNING id, title, body, author_id, created_at
     )
     SELECT i.id, i.title, i.body, i.author_id,
            u.display_name AS author_display_name,
            '0' AS comments_count,
            i.created_at
     FROM inserted i
     JOIN users u ON u.id = i.author_id`,
    [input.title, input.body, input.authorId],
  );
  return toPost(result.rows[0]);
}

export async function updatePost(
  id: number,
  input: UpdatePostInput,
): Promise<Post | null> {
  const fields: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  if (input.title !== undefined) {
    fields.push(`title = $${paramIndex++}`);
    values.push(input.title);
  }
  if (input.body !== undefined) {
    fields.push(`body = $${paramIndex++}`);
    values.push(input.body);
  }

  values.push(id);
  const idParam = paramIndex;

  const result = await pool.query<PostRow>(
    `WITH updated AS (
       UPDATE posts SET ${fields.join(", ")}
       WHERE id = $${idParam}
       RETURNING id, title, body, author_id, created_at
     )
     SELECT up.id, up.title, up.body, up.author_id,
            u.display_name AS author_display_name,
            (SELECT COUNT(*) FROM comments c WHERE c.post_id = up.id) AS comments_count,
            up.created_at
     FROM updated up
     JOIN users u ON u.id = up.author_id`,
    values,
  );
  if (result.rows.length === 0) return null;
  return toPost(result.rows[0]);
}

export async function deletePost(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM posts WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}
