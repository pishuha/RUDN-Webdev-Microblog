import type { Request, Response, NextFunction } from "express";
import {
  listPosts,
  getPost,
  createNewPost,
  updateExistingPost,
  removePost,
  AuthorNotFoundError,
} from "../services/posts.service.ts";
import type {
  CreatePostInput,
  UpdatePostInput,
  PostFilters,
} from "../types/index.ts";

function parseId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}

function parsePositiveInt(raw: unknown): number | null {
  if (typeof raw !== "string" || !/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}

export async function getPosts(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const query = req.query as Record<string, unknown>;
    const filters: PostFilters = {
      sort: "new",
      limit: 10,
      page: 1,
    };

    if (query.authorId !== undefined) {
      const authorId = parsePositiveInt(query.authorId);
      if (authorId === null) {
        res.status(400).json({ error: "authorId должен быть целым положительным числом" });
        return;
      }
      filters.authorId = authorId;
    }

    if (query.q !== undefined) {
      if (typeof query.q !== "string") {
        res.status(400).json({ error: "q должен быть строкой" });
        return;
      }
      if (query.q.trim().length > 0) {
        filters.q = query.q;
      }
    }

    if (query.sort !== undefined) {
      if (
        typeof query.sort !== "string" ||
        !["new", "old", "title"].includes(query.sort)
      ) {
        res.status(400).json({ error: "sort должен быть new, old или title" });
        return;
      }
      filters.sort = query.sort as PostFilters["sort"];
    }

    if (query.limit !== undefined) {
      const limit = parsePositiveInt(query.limit);
      if (limit === null || limit < 1 || limit > 50) {
        res.status(400).json({ error: "limit должен быть целым числом от 1 до 50" });
        return;
      }
      filters.limit = limit;
    }

    if (query.page !== undefined) {
      const page = parsePositiveInt(query.page);
      if (page === null) {
        res.status(400).json({ error: "page должен быть целым положительным числом" });
        return;
      }
      filters.page = page;
    }

    const posts = await listPosts(filters);
    res.status(200).json(posts);
  } catch (error) {
    next(error);
  }
}

export async function getPostById(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      res.status(400).json({ error: "id должен быть целым положительным числом" });
      return;
    }
    const post = await getPost(id);
    if (!post) {
      res.status(404).json({ error: "Пост не найден" });
      return;
    }
    res.status(200).json(post);
  } catch (error) {
    next(error);
  }
}

export async function createPostHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const input = req.body as CreatePostInput;
    const post = await createNewPost(input);
    res.status(201).json(post);
  } catch (error) {
    if (error instanceof AuthorNotFoundError) {
      res.status(400).json({ error: error.message });
      return;
    }
    next(error);
  }
}

export async function updatePostHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      res.status(400).json({ error: "id должен быть целым положительным числом" });
      return;
    }
    const input = req.body as UpdatePostInput;
    const post = await updateExistingPost(id, input);
    if (!post) {
      res.status(404).json({ error: "Пост не найден" });
      return;
    }
    res.status(200).json(post);
  } catch (error) {
    next(error);
  }
}

export async function deletePostHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      res.status(400).json({ error: "id должен быть целым положительным числом" });
      return;
    }
    const deleted = await removePost(id);
    if (!deleted) {
      res.status(404).json({ error: "Пост не найден" });
      return;
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
