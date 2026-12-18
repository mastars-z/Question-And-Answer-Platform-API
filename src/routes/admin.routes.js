import express from "express";
import { blockUserController, deleteUserController, getAllUsersController, unblockUserController } from "../controllers/admin.controller.js";
import authorize from "../middleware/authorize.js";
import authenticate from "../middleware/authenticate.js";

const router = express.Router()

/**
 * @swagger
 * /api/v1/admin/users:
 *   get:
 *     summary: Get all users
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Users retrieved successfully.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Admin access required.
 *       500:
 *         description: Internal server error.
 */
router.get("/users", authenticate, authorize("ADMIN"), getAllUsersController)

/**
 * @swagger
 * /api/v1/admin/{id}/block:
 *   patch:
 *     summary: Block a user
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the user to block.
 *     responses:
 *       200:
 *         description: User blocked successfully.
 *       400:
 *         description: Invalid user ID.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: You are not allowed to block this user.
 *       404:
 *         description: User not found.
 *       500:
 *         description: Internal server error.
 */
router.patch("/:id/block", authenticate, authorize("ADMIN"), blockUserController)

/**
 * @swagger
 * /api/v1/admin/{id}/unblock:
 *   patch:
 *     summary: Unblock a user
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the user to unblock.
 *     responses:
 *       200:
 *         description: User unblocked successfully.
 *       400:
 *         description: Invalid user ID.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Admin access required.
 *       404:
 *         description: User not found.
 *       500:
 *         description: Internal server error.
 */
router.patch("/:id/unblock", authenticate, authorize("ADMIN"), unblockUserController)

/**
 * @swagger
 * /api/v1/admin/{id}:
 *   delete:
 *     summary: Delete a user
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the user to delete.
 *     responses:
 *       200:
 *         description: User deleted successfully.
 *       400:
 *         description: Invalid user ID.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: You are not allowed to delete this user.
 *       404:
 *         description: User not found.
 *       500:
 *         description: Internal server error.
 */
router.delete("/:id", authenticate, authorize("ADMIN"), deleteUserController)

export default router