import { Router } from "express";
import {
  getFollowUps,
  getFollowUpById,
  createFollowUp,
  updateFollowUp,
  deleteFollowUp,
} from "../controllers/followUp.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

router.get(
  "/",
  authenticate,
  authorize("ADMIN", "SALES", "WAREHOUSE", "ACCOUNTS"),
  getFollowUps
);

router.get(
  "/:id",
  authenticate,
  authorize("ADMIN", "SALES", "WAREHOUSE", "ACCOUNTS"),
  getFollowUpById
);

router.post(
  "/",
  authenticate,
  authorize("ADMIN", "SALES"),
  createFollowUp
);

router.put(
  "/:id",
  authenticate,
  authorize("ADMIN", "SALES"),
  updateFollowUp
);

router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN", "SALES"),
  deleteFollowUp
);

export default router;