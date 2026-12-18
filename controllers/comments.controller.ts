import type { Request, Response, NextFunction } from "express";
import {
  listCommentsForPost,
  createNewComment,
  updateExistingComment,
  removeComment,
  PostNotFoundError,
  AuthorNotFoundError,
} from "../services/comments.service.ts";
import type { CreateCommentInput, UpdateCommentInput } from "../types/index.ts";

function parseId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}

export async function getComments(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const postId = parseId(req.params.postId);
    if (postId === null) {
      res.status(400).json({ error: "postId должен быть целым положительным числом" });
      return;
    }
    const comments = await listCommentsForPost(postId);
    if (comments === null) {
      res.status(404).json({ error: "Пост не найден" });
      return;
    }
    res.status(200).json(comments);
  } catch (error) {
    next(error);
  }
}

export async function createCommentHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const postId = parseId(req.params.postId);
    if (postId === null) {
      res.status(400).json({ error: "postId должен быть целым положительным числом" });
      return;
    }
    const input = req.body as CreateCommentInput;
    const comment = await createNewComment(postId, input);
    res.status(201).json(comment);
  } catch (error) {
    if (error instanceof PostNotFoundError) {
      res.status(404).json({ error: error.message });
      return;
    }
    if (error instanceof AuthorNotFoundError) {
      res.status(400).json({ error: error.message });
      return;
    }
    next(error);
  }
}

export async function updateCommentHandler(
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
    const input = req.body as UpdateCommentInput;
    const comment = await updateExistingComment(id, input);
    if (!comment) {
      res.status(404).json({ error: "Комментарий не найден" });
      return;
    }
    res.status(200).json(comment);
  } catch (error) {
    next(error);
  }
}

export async function deleteCommentHandler(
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
    const deleted = await removeComment(id);
    if (!deleted) {
      res.status(404).json({ error: "Комментарий не найден" });
      return;
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
