import { Router } from "express";
import { login } from "../controllers/auth.controller";
import { authenticate, AuthRequest } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

router.post("/login", login);

router.get("/me", authenticate, (req: AuthRequest, res) => {
  res.json({
    success: true,
    message: "Authenticated user",
    data: {
      user: req.user,
    },
  });
});

router.get(
  "/admin-test",
  authenticate,
  authorize("ADMIN"),
  (_req: AuthRequest, res) => {
    res.json({
      success: true,
      message: "Admin access granted",
    });
  }
);

export default router;
