import { Router } from "express";
import {
  getStockMovements,
  getStockMovementById,
  createStockMovement,
} from "../controllers/stockMovement.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

router.get(
  "/",
  authenticate,
  authorize("ADMIN", "WAREHOUSE", "SALES", "ACCOUNTS"),
  getStockMovements
);

router.get(
  "/:id",
  authenticate,
  authorize("ADMIN", "WAREHOUSE", "SALES", "ACCOUNTS"),
  getStockMovementById
);

router.post(
  "/",
  authenticate,
  authorize("ADMIN", "WAREHOUSE"),
  createStockMovement
);

export default router;