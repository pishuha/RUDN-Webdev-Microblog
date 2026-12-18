import type { NextFunction, Request, Response } from "express";
import type { CreateUserInput, UpdateUserInput } from "../types/index.ts";

function isValidEmail(value: string): boolean {
  const parts = value.split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (local.length === 0 || domain.length === 0) return false;
  if (/\s/.test(value)) return false;
  return true;
}

export function validateCreateUser(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const body = req.body as Record<string, unknown>;
  const rawEmail = body.email;
  const rawDisplayName = body.displayName;

  if (typeof rawEmail !== "string") {
    res.status(400).json({ error: "Поле email обязательно и должно быть строкой" });
    return;
  }
  const email = rawEmail.trim();
  if (!isValidEmail(email)) {
    res.status(400).json({ error: "Некорректный email" });
    return;
  }

  if (typeof rawDisplayName !== "string") {
    res.status(400).json({ error: "Поле displayName обязательно и должно быть строкой" });
    return;
  }
  const displayName = rawDisplayName.trim();
  if (displayName.length < 1 || displayName.length > 50) {
    res.status(400).json({ error: "displayName должен быть от 1 до 50 символов" });
    return;
  }

  const input: CreateUserInput = { email, displayName };
  req.body = input;
  next();
}

export function validateUpdateUser(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const body = req.body as Record<string, unknown>;
  const hasEmail = "email" in body && body.email !== undefined;
  const hasDisplayName = "displayName" in body && body.displayName !== undefined;

  if (!hasEmail && !hasDisplayName) {
    res.status(400).json({ error: "Нужно передать хотя бы одно поле: email или displayName" });
    return;
  }

  const input: UpdateUserInput = {};

  if (hasEmail) {
    if (typeof body.email !== "string") {
      res.status(400).json({ error: "Поле email должно быть строкой" });
      return;
    }
    const email = body.email.trim();
    if (!isValidEmail(email)) {
      res.status(400).json({ error: "Некорректный email" });
      return;
    }
    input.email = email;
  }

  if (hasDisplayName) {
    if (typeof body.displayName !== "string") {
      res.status(400).json({ error: "Поле displayName должно быть строкой" });
      return;
    }
    const displayName = body.displayName.trim();
    if (displayName.length < 1 || displayName.length > 50) {
      res.status(400).json({ error: "displayName должен быть от 1 до 50 символов" });
      return;
    }
    input.displayName = displayName;
  }

  req.body = input;
  next();
}
