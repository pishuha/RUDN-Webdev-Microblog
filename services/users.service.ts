import {
  findAllUsers,
  findUserById,
  createUser,
  updateUser,
  deleteUser,
} from "../repositories/users.repository.ts";
import type { User, CreateUserInput, UpdateUserInput } from "../types/index.ts";

export class DuplicateEmailError extends Error {
  constructor() {
    super("Email уже занят");
  }
}

export async function listUsers(): Promise<User[]> {
  return findAllUsers();
}

export async function getUser(id: number): Promise<User | null> {
  return findUserById(id);
}

export async function createNewUser(input: CreateUserInput): Promise<User> {
  try {
    return await createUser(input);
  } catch (error: unknown) {
    if (isPgError(error) && error.code === "23505") {
      throw new DuplicateEmailError();
    }
    throw error;
  }
}

export async function updateExistingUser(
  id: number,
  input: UpdateUserInput,
): Promise<User | null> {
  try {
    return await updateUser(id, input);
  } catch (error: unknown) {
    if (isPgError(error) && error.code === "23505") {
      throw new DuplicateEmailError();
    }
    throw error;
  }
}

export async function removeUser(id: number): Promise<boolean> {
  return deleteUser(id);
}

function isPgError(error: unknown): error is { code: string } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code: unknown }).code === "string"
  );
}
