import { Router } from "express";
import {
  getUsers,
  getUserById,
  createUserHandler,
  updateUserHandler,
  deleteUserHandler,
} from "../controllers/users.controller.ts";
import {
  validateCreateUser,
  validateUpdateUser,
} from "../middleware/validateUser.ts";

const router = Router();

router.get("/", getUsers);
router.get("/:id", getUserById);
router.post("/", validateCreateUser, createUserHandler);
router.patch("/:id", validateUpdateUser, updateUserHandler);
router.delete("/:id", deleteUserHandler);

export default router;
