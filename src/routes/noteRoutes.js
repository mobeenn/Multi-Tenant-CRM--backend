import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
   addNote,
   getNotes,
   updateNote,
   deleteNote,
} from "../controllers/noteController.js";

const router = express.Router();

router.use(authMiddleware); // All routes require login

router.post("/", addNote);
router.get("/:customerId", getNotes);
router.put("/:id", updateNote);
router.delete("/:id", deleteNote);

export default router;
