import bcrypt from "bcryptjs";
import { DeleteCommand, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../config/dynamoDb.js";
import {
  createUser as createUserItem,
  findUserByEmail,
  findUserById,
  updateUser as updateUserItem,
} from "../models/user.model.js";
import {
  deleteComment as deleteCommentItem,
  findCommentById,
} from "../models/comment.model.js";
import { sanitizeUser } from "../utils/sanitizeUser.js";

export const getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const { Items = [] } = await docClient.send(
      new ScanCommand({ TableName: TABLES.USERS }),
    );
    const sorted = Items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const totalUsers = sorted.length;
    const totalPages = Math.ceil(totalUsers / limit);
    const users = sorted
      .slice((page - 1) * limit, page * limit)
      .map(sanitizeUser);

    return res.status(200).json({
      success: true,
      data: {
        users,
        pagination: { currentPage: page, totalPages, totalUsers, limit },
      },
    });
  } catch (error) {
    console.error("[getUsers] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await findUserById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: sanitizeUser(user),
    });
  } catch (error) {
    console.error("[getUserById] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch user",
    });
  }
};

export const createUser = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "username, email, and password are required",
      });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Email already in use",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await createUserItem({
      username,
      email,
      password: hashedPassword,
      role: role || "user",
    });

    return res.status(201).json({
      success: true,
      data: sanitizeUser(user),
      message: "User created successfully",
    });
  } catch (error) {
    console.error("[createUser] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create user",
    });
  }
};

export const updateUser = async (req, res) => {
  try {
    const existing = await findUserById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const updates = {};
    if (req.body.username) updates.username = req.body.username.trim();
    if (req.body.email) updates.email = req.body.email.toLowerCase().trim();
    if (req.body.password) {
      updates.password = await bcrypt.hash(req.body.password, 10);
    }

    const updated = await updateUserItem(existing.userId, updates);
    return res.status(200).json({
      success: true,
      data: sanitizeUser(updated),
      message: "User updated successfully",
    });
  } catch (error) {
    console.error("[updateUser] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update user",
    });
  }
};

export const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!["user", "admin", "super_admin"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      });
    }

    const existing = await findUserById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const updated = await updateUserItem(existing.userId, { role });
    return res.status(200).json({
      success: true,
      data: sanitizeUser(updated),
      message: "User role updated successfully",
    });
  } catch (error) {
    console.error("[updateUserRole] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update user role",
    });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const existing = await findUserById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await updateUserItem(existing.userId, { isDeleted: true });
    return res.status(200).json({
      success: true,
      message: "User soft-deleted successfully",
    });
  } catch (error) {
    console.error("[deleteUser] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete user",
    });
  }
};

export const hardDeleteUser = async (req, res) => {
  try {
    const existing = await findUserById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await docClient.send(
      new DeleteCommand({
        TableName: TABLES.USERS,
        Key: { userId: existing.userId },
      }),
    );

    return res.status(200).json({
      success: true,
      message: "User permanently deleted",
    });
  } catch (error) {
    console.error("[hardDeleteUser] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to permanently delete user",
    });
  }
};

export const restoreUser = async (req, res) => {
  try {
    const existing = await findUserById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const restored = await updateUserItem(existing.userId, {
      isDeleted: false,
    });
    return res.status(200).json({
      success: true,
      data: sanitizeUser(restored),
      message: "User restored successfully",
    });
  } catch (error) {
    console.error("[restoreUser] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to restore user",
    });
  }
};

export const getAllComments = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const { Items = [] } = await docClient.send(
      new ScanCommand({ TableName: TABLES.COMMENTS }),
    );
    const sorted = Items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const totalComments = sorted.length;
    const totalPages = Math.ceil(totalComments / limit);
    const comments = sorted.slice((page - 1) * limit, page * limit);

    return res.status(200).json({
      success: true,
      data: {
        comments,
        pagination: { currentPage: page, totalPages, totalComments, limit },
      },
    });
  } catch (error) {
    console.error("[getAllComments] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch comments",
    });
  }
};

export const deleteUserComment = async (req, res) => {
  try {
    const comment = await findCommentById(req.params.commentId);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    await deleteCommentItem(comment.commentId);
    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    console.error("[deleteUserComment] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete comment",
    });
  }
};
