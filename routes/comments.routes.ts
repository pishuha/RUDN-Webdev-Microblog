import { Router } from "express";
import {
  updateCommentHandler,
  deleteCommentHandler,
} from "../controllers/comments.controller.ts";
import { validateUpdateComment } from "../middleware/validateComment.ts";

const router = Router();

router.patch("/:id", validateUpdateComment, updateCommentHandler);
router.delete("/:id", deleteCommentHandler);

export default router;
