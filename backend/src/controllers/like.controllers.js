import {
  createLike as createLikeItem,
  getLikesByPostId,
  removeLike as removeLikeItem,
} from "../models/like.model.js";
import { findPostById } from "../models/post.model.js";

export const getPostLikes = async (req, res) => {
  try {
    const { postId } = req.params;
    const post = await findPostById(postId);
    if (!post || post.isDeleted || post.draft) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const likes = await getLikesByPostId(postId);
    return res.status(200).json({
      success: true,
      data: likes,
      likeCount: likes.length,
    });
  } catch (error) {
    console.error("[getPostLikes] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch likes",
    });
  }
};

export const createLike = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user.id;

    const post = await findPostById(postId);
    if (!post || post.isDeleted || post.draft) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const like = await createLikeItem({ postId, userId });
    const likes = await getLikesByPostId(postId);

    return res.status(201).json({
      success: true,
      data: like,
      likeCount: likes.length,
      message: "Like added successfully",
    });
  } catch (error) {
    console.error("[createLike] Error:", error);
    if (error.code === "DUPLICATE_LIKE") {
      return res.status(400).json({
        success: false,
        message: "You have already liked this post",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Failed to add like",
    });
  }
};

export const removeLike = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user.id;

    const deleted = await removeLikeItem({ postId, userId });
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Like not found",
      });
    }

    const likes = await getLikesByPostId(postId);
    return res.status(200).json({
      success: true,
      likeCount: likes.length,
      message: "Like removed successfully",
    });
  } catch (error) {
    console.error("[removeLike] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to remove like",
    });
  }
};
