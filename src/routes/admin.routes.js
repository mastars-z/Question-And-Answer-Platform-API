import express from "express";
import { blockUserController, deleteUserController, getAllUsersController, unblockUserController } from "../controllers/admin.controller.js";
import authorize from "../middleware/authorize.js";
import authenticate from "../middleware/authenticate.js";

const router = express.Router()

router.get("/users", authenticate, authorize("ADMIN"), getAllUsersController)
router.patch("/:id/block", authenticate, authorize("ADMIN"), blockUserController)
router.patch("/:id/unblock", authenticate, authorize("ADMIN"), unblockUserController)
router.delete("/:id", authenticate, authorize("ADMIN"), deleteUserController)

export default router