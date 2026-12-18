import type { NextFunction, Request, Response } from "express";
import type { CreatePostInput, UpdatePostInput } from "../types/index.ts";

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

export function validateCreatePost(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const body = req.body as Record<string, unknown>;

  if (typeof body.title !== "string") {
    res.status(400).json({ error: "Поле title обязательно и должно быть строкой" });
    return;
  }
  const title = body.title.trim();
  if (title.length < 1 || title.length > 100) {
    res.status(400).json({ error: "title должен быть от 1 до 100 символов" });
    return;
  }

  if (typeof body.body !== "string") {
    res.status(400).json({ error: "Поле body обязательно и должно быть строкой" });
    return;
  }
  const postBody = body.body.trim();
  if (postBody.length < 1 || postBody.length > 5000) {
    res.status(400).json({ error: "body должен быть от 1 до 5000 символов" });
    return;
  }

  if (!isPositiveInteger(body.authorId)) {
    res.status(400).json({ error: "authorId должен быть целым положительным числом" });
    return;
  }

  const input: CreatePostInput = {
    title,
    body: postBody,
    authorId: body.authorId,
  };
  req.body = input;
  next();
}

export function validateUpdatePost(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const body = req.body as Record<string, unknown>;
  const hasTitle = "title" in body && body.title !== undefined;
  const hasBody = "body" in body && body.body !== undefined;

  if (!hasTitle && !hasBody) {
    res.status(400).json({ error: "Нужно передать хотя бы одно поле: title или body" });
    return;
  }

  const input: UpdatePostInput = {};

  if (hasTitle) {
    if (typeof body.title !== "string") {
      res.status(400).json({ error: "Поле title должно быть строкой" });
      return;
    }
    const title = body.title.trim();
    if (title.length < 1 || title.length > 100) {
      res.status(400).json({ error: "title должен быть от 1 до 100 символов" });
      return;
    }
    input.title = title;
  }

  if (hasBody) {
    if (typeof body.body !== "string") {
      res.status(400).json({ error: "Поле body должно быть строкой" });
      return;
    }
    const postBody = body.body.trim();
    if (postBody.length < 1 || postBody.length > 5000) {
      res.status(400).json({ error: "body должен быть от 1 до 5000 символов" });
      return;
    }
    input.body = postBody;
  }

  req.body = input;
  next();
}
