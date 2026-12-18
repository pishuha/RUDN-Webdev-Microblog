import type { Request, Response, NextFunction } from "express";
import {
  listUsers,
  getUser,
  createNewUser,
  updateExistingUser,
  removeUser,
  DuplicateEmailError,
} from "../services/users.service.ts";
import type { CreateUserInput, UpdateUserInput } from "../types/index.ts";

function parseId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}

export async function getUsers(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const users = await listUsers();
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
}

export async function getUserById(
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
    const user = await getUser(id);
    if (!user) {
      res.status(404).json({ error: "Пользователь не найден" });
      return;
    }
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
}

export async function createUserHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const input = req.body as CreateUserInput;
    const user = await createNewUser(input);
    res.status(201).json(user);
  } catch (error) {
    if (error instanceof DuplicateEmailError) {
      res.status(409).json({ error: error.message });
      return;
    }
    next(error);
  }
}

export async function updateUserHandler(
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
    const input = req.body as UpdateUserInput;
    const user = await updateExistingUser(id, input);
    if (!user) {
      res.status(404).json({ error: "Пользователь не найден" });
      return;
    }
    res.status(200).json(user);
  } catch (error) {
    if (error instanceof DuplicateEmailError) {
      res.status(409).json({ error: error.message });
      return;
    }
    next(error);
  }
}

export async function deleteUserHandler(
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
    const deleted = await removeUser(id);
    if (!deleted) {
      res.status(404).json({ error: "Пользователь не найден" });
      return;
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
