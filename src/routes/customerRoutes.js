import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
   createCustomer,
   getCustomers,
   updateCustomer,
   deleteCustomer,
   restoreCustomer,
} from "../controllers/customerController.js";

const router = express.Router();

router.use(authMiddleware); // All routes require login

router.post("/", createCustomer);
router.get("/", getCustomers);
router.put("/:id", updateCustomer);
router.delete("/:id", deleteCustomer);
router.post("/restore/:id", restoreCustomer);

export default router;
