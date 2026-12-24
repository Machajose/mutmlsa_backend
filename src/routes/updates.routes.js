// routes/updates.routes.js
import { Router } from "express";
import { adminAuth } from "../middleware/adminAuth.js";
import {
  listPublic,
  adminList,
  adminCreate,
  adminUpdate,
  adminDelete,
} from "../controllers/updates.controller.js";

const router = Router();

router.get("/", listPublic);
router.get("/admin/all", adminAuth, adminList);
router.post("/", adminAuth, adminCreate);
router.patch("/:id", adminAuth, adminUpdate);
router.delete("/:id", adminAuth, adminDelete);

export default router;
