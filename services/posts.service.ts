import {
  findPosts,
  findPostById,
  createPost,
  updatePost,
  deletePost,
} from "../repositories/posts.repository.ts";
import { findUserById } from "../repositories/users.repository.ts";
import type {
  Post,
  CreatePostInput,
  UpdatePostInput,
  PostFilters,
} from "../types/index.ts";

export class AuthorNotFoundError extends Error {
  constructor() {
    super("Пользователь с указанным authorId не существует");
  }
}

export async function listPosts(filters: PostFilters): Promise<Post[]> {
  return findPosts(filters);
}

export async function getPost(id: number): Promise<Post | null> {
  return findPostById(id);
}

export async function createNewPost(input: CreatePostInput): Promise<Post> {
  const author = await findUserById(input.authorId);
  if (!author) {
    throw new AuthorNotFoundError();
  }
  return createPost(input);
}

export async function updateExistingPost(
  id: number,
  input: UpdatePostInput,
): Promise<Post | null> {
  return updatePost(id, input);
}

export async function removePost(id: number): Promise<boolean> {
  return deletePost(id);
}
