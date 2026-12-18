import { pool } from "../db/pool.ts";
import type {
  Comment,
  CommentRow,
  CreateCommentInput,
  UpdateCommentInput,
} from "../types/index.ts";

function toComment(row: CommentRow): Comment {
  return {
    id: row.id,
    postId: row.post_id,
    body: row.body,
    author: {
      id: row.author_id,
      displayName: row.author_display_name,
    },
    createdAt: row.created_at.toISOString(),
  };
}

export async function findCommentsByPostId(postId: number): Promise<Comment[]> {
  const result = await pool.query<CommentRow>(
    `SELECT c.id, c.post_id, c.body, c.author_id,
            u.display_name AS author_display_name,
            c.created_at
     FROM comments c
     JOIN users u ON u.id = c.author_id
     WHERE c.post_id = $1
     ORDER BY c.created_at ASC, c.id ASC`,
    [postId],
  );
  return result.rows.map(toComment);
}

export async function createComment(
  postId: number,
  input: CreateCommentInput,
): Promise<Comment> {
  const result = await pool.query<CommentRow>(
    `WITH inserted AS (
       INSERT INTO comments (body, post_id, author_id)
       VALUES ($1, $2, $3)
       RETURNING id, post_id, body, author_id, created_at
     )
     SELECT i.id, i.post_id, i.body, i.author_id,
            u.display_name AS author_display_name,
            i.created_at
     FROM inserted i
     JOIN users u ON u.id = i.author_id`,
    [input.body, postId, input.authorId],
  );
  return toComment(result.rows[0]);
}

export async function updateComment(
  id: number,
  input: UpdateCommentInput,
): Promise<Comment | null> {
  const result = await pool.query<CommentRow>(
    `WITH updated AS (
       UPDATE comments SET body = $1
       WHERE id = $2
       RETURNING id, post_id, body, author_id, created_at
     )
     SELECT up.id, up.post_id, up.body, up.author_id,
            u.display_name AS author_display_name,
            up.created_at
     FROM updated up
     JOIN users u ON u.id = up.author_id`,
    [input.body, id],
  );
  if (result.rows.length === 0) return null;
  return toComment(result.rows[0]);
}

export async function deleteComment(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM comments WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}
