import express from "express";
import {
  createOrder,
  getAllOrders,
  getMyOrders
} from "../controllers/orderController.js";
import { admin, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/").post(protect, createOrder);
router.get("/my-orders", protect, getMyOrders);
router.get("/admin/all", protect, admin, getAllOrders);

export default router;
