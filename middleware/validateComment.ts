import type { NextFunction, Request, Response } from "express";
import type { CreateCommentInput, UpdateCommentInput } from "../types/index.ts";

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

export function validateCreateComment(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const body = req.body as Record<string, unknown>;

  if (typeof body.body !== "string") {
    res.status(400).json({ error: "Поле body обязательно и должно быть строкой" });
    return;
  }
  const commentBody = body.body.trim();
  if (commentBody.length < 1 || commentBody.length > 1000) {
    res.status(400).json({ error: "body должен быть от 1 до 1000 символов" });
    return;
  }

  if (!isPositiveInteger(body.authorId)) {
    res.status(400).json({ error: "authorId должен быть целым положительным числом" });
    return;
  }

  const input: CreateCommentInput = {
    body: commentBody,
    authorId: body.authorId,
  };
  req.body = input;
  next();
}

export function validateUpdateComment(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const body = req.body as Record<string, unknown>;

  if (typeof body.body !== "string") {
    res.status(400).json({ error: "Поле body обязательно и должно быть строкой" });
    return;
  }
  const commentBody = body.body.trim();
  if (commentBody.length < 1 || commentBody.length > 1000) {
    res.status(400).json({ error: "body должен быть от 1 до 1000 символов" });
    return;
  }

  const input: UpdateCommentInput = { body: commentBody };
  req.body = input;
  next();
}
