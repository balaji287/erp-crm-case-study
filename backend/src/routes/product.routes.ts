import { Router } from "express";
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

router.get(
  "/",
  authenticate,
  authorize("ADMIN", "WAREHOUSE", "SALES", "ACCOUNTS"),
  getProducts
);

router.get(
  "/:id",
  authenticate,
  authorize("ADMIN", "WAREHOUSE", "SALES", "ACCOUNTS"),
  getProductById
);

router.post(
  "/",
  authenticate,
  authorize("ADMIN", "WAREHOUSE"),
  createProduct
);

router.put(
  "/:id",
  authenticate,
  authorize("ADMIN", "WAREHOUSE"),
  updateProduct
);

router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN", "WAREHOUSE"),
  deleteProduct
);

export default router;