import {
  findCommentsByPostId,
  createComment,
  updateComment,
  deleteComment,
} from "../repositories/comments.repository.ts";
import { findPostById } from "../repositories/posts.repository.ts";
import { findUserById } from "../repositories/users.repository.ts";
import type {
  Comment,
  CreateCommentInput,
  UpdateCommentInput,
} from "../types/index.ts";

export class PostNotFoundError extends Error {
  constructor() {
    super("Пост не найден");
  }
}

export class AuthorNotFoundError extends Error {
  constructor() {
    super("Пользователь с указанным authorId не существует");
  }
}

export async function listCommentsForPost(postId: number): Promise<Comment[] | null> {
  const post = await findPostById(postId);
  if (!post) return null;
  return findCommentsByPostId(postId);
}

export async function createNewComment(
  postId: number,
  input: CreateCommentInput,
): Promise<Comment> {
  const post = await findPostById(postId);
  if (!post) {
    throw new PostNotFoundError();
  }
  const author = await findUserById(input.authorId);
  if (!author) {
    throw new AuthorNotFoundError();
  }
  return createComment(postId, input);
}

export async function updateExistingComment(
  id: number,
  input: UpdateCommentInput,
): Promise<Comment | null> {
  return updateComment(id, input);
}

export async function removeComment(id: number): Promise<boolean> {
  return deleteComment(id);
}
