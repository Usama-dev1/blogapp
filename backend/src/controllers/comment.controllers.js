import {
  createComment as createCommentItem,
  deleteComment as deleteCommentItem,
  findCommentById,
  getCommentsByPostId,
  updateComment as updateCommentItem,
} from "../models/comment.model.js";
import { findPostById } from "../models/post.model.js";

export const getAllComments = async (req, res) => {
  try {
    const { postId } = req.params;
    const post = await findPostById(postId);
    if (!post || post.isDeleted || post.draft) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const all = await getCommentsByPostId(postId);
    const totalComments = all.length;
    const totalPages = Math.ceil(totalComments / limit);
    const comments = all.slice((page - 1) * limit, page * limit);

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

export const createComment = async (req, res) => {
  try {
    const { postId } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment content is required",
      });
    }

    const post = await findPostById(postId);
    if (!post || post.isDeleted || post.draft) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const comment = await createCommentItem({ postId, userId, content });
    return res.status(201).json({
      success: true,
      data: comment,
      message: "Comment added successfully",
    });
  } catch (error) {
    console.error("[createComment] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create comment",
    });
  }
};

export const getCommentById = async (req, res) => {
  try {
    const comment = await findCommentById(req.params.id);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: comment,
    });
  } catch (error) {
    console.error("[getCommentById] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch comment",
    });
  }
};

export const updateComment = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment content is required",
      });
    }

    const comment = await findCommentById(req.params.id);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    const isOwner = comment.userId === req.user.id;
    const isAdmin =
      req.user.role === "admin" || req.user.role === "super_admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this comment",
      });
    }

    const updated = await updateCommentItem(comment.commentId, content);
    return res.status(200).json({
      success: true,
      data: updated,
      message: "Comment updated successfully",
    });
  } catch (error) {
    console.error("[updateComment] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update comment",
    });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const comment = await findCommentById(req.params.id);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    const isOwner = comment.userId === req.user.id;
    const isAdmin =
      req.user.role === "admin" || req.user.role === "super_admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this comment",
      });
    }

    await deleteCommentItem(comment.commentId);
    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    console.error("[deleteComment] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete comment",
    });
  }
};
