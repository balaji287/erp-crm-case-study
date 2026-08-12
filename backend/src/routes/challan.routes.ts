import { Router } from "express";
import {
  getChallans,
  getChallanById,
  createChallan,
  confirmChallan,
} from "../controllers/challan.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

router.get(
  "/",
  authenticate,
  authorize("ADMIN", "SALES", "WAREHOUSE", "ACCOUNTS"),
  getChallans
);

router.get(
  "/:id",
  authenticate,
  authorize("ADMIN", "SALES", "WAREHOUSE", "ACCOUNTS"),
  getChallanById
);

router.post(
  "/",
  authenticate,
  authorize("ADMIN", "SALES"),
  createChallan
);

router.post(
  "/:id/confirm",
  authenticate,
  authorize("ADMIN", "SALES"),
  confirmChallan
);

export default router;