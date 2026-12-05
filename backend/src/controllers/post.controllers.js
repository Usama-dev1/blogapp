import { DeleteCommand, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../config/dynamoDb.js";
import {
  attachCategories,
  createPost as createPostItem,
  findPostById,
  getAllPosts,
  updatePost as updatePostItem,
} from "../models/post.model.js";

function paginate(items, page, limit) {
  const totalPosts = items.length;
  const totalPages = Math.ceil(totalPosts / limit);
  const start = (page - 1) * limit;
  return {
    items: items.slice(start, start + limit),
    pagination: { currentPage: page, totalPages, totalPosts, limit },
  };
}

export const createPost = async (req, res) => {
  try {
    const { title, content, categoryId, draft } = req.body;
    const userId = req.user.id;
    if (!title || !content || !categoryId || !userId) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const newPost = await createPostItem({
      title,
      content,
      categoryId,
      userId,
      draft: draft ?? false,
    });
    const [populated] = await attachCategories([newPost]);

    return res.status(201).json({
      success: true,
      data: populated,
      message: "Post created successfully",
    });
  } catch (error) {
    console.error("[createPost] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create post",
    });
  }
};

export const getPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const { myPosts } = req.query;

    const all = await getAllPosts();
    const filtered = all.filter((p) => {
      if (p.isDeleted || p.draft) return false;
      if (myPosts === "true" && req.user?.id) return p.userId === req.user.id;
      return true;
    });

    const { items, pagination } = paginate(filtered, page, limit);
    const posts = await attachCategories(items);

    return res.status(200).json({
      success: true,
      data: { posts, pagination },
    });
  } catch (error) {
    console.error("[getPosts] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch posts",
    });
  }
};

export const getPostById = async (req, res) => {
  try {
    const post = await findPostById(req.params.id);
    if (!post || post.isDeleted || post.draft) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const [populated] = await attachCategories([post]);
    return res.status(200).json({
      success: true,
      data: populated,
    });
  } catch (error) {
    console.error("[getPostById] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch post",
    });
  }
};

export const getDraftPosts = async (req, res) => {
  try {
    const userId = req.user.id;
    let page = parseInt(req.query.page);
    if (!page || page < 1) page = 1;

    let limit = parseInt(req.query.limit);
    if (!limit || limit < 1) limit = 10;
    limit = Math.min(limit, 50);

    const canSeeAllDraft =
      req.user.role === "admin" || req.user.role === "super_admin";
    const all = await getAllPosts();
    const filtered = all.filter((p) => {
      if (p.isDeleted || !p.draft) return false;
      if (canSeeAllDraft && req.query.allDrafts === "true") return true;
      return p.userId === userId;
    });

    const { items, pagination } = paginate(filtered, page, limit);
    const posts = await attachCategories(items);

    return res.status(200).json({
      success: true,
      data: { posts, pagination },
    });
  } catch (error) {
    console.error("[getDraftPosts] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch draft posts",
    });
  }
};

export const getDraftPostById = async (req, res) => {
  try {
    const post = await findPostById(req.params.id);
    if (!post || post.isDeleted || !post.draft) {
      return res.status(404).json({
        success: false,
        message: "Draft post not found",
      });
    }

    const isOwner = post.userId === req.user.id;
    const isAdmin =
      req.user.role === "admin" || req.user.role === "super_admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this draft",
      });
    }

    const [populated] = await attachCategories([post]);
    return res.status(200).json({
      success: true,
      data: populated,
    });
  } catch (error) {
    console.error("[getDraftPostById] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch draft post",
    });
  }
};

export const updatePost = async (req, res) => {
  try {
    const post = await findPostById(req.params.id);
    if (!post || post.isDeleted) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const isOwner = post.userId === req.user.id;
    const isAdmin =
      req.user.role === "admin" || req.user.role === "super_admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this post",
      });
    }

    const updates = {};
    if (req.body.title !== undefined) updates.title = String(req.body.title).trim();
    if (req.body.content !== undefined) updates.content = String(req.body.content).trim();
    if (req.body.categoryId !== undefined) updates.categoryId = req.body.categoryId;
    if (req.body.draft !== undefined) updates.draft = Boolean(req.body.draft);

    const updated = await updatePostItem(post.postId, updates);
    const [populated] = await attachCategories([updated]);

    return res.status(200).json({
      success: true,
      data: populated,
      message: "Post updated successfully",
    });
  } catch (error) {
    console.error("[updatePost] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update post",
    });
  }
};

export const deletePost = async (req, res) => {
  try {
    const post = await findPostById(req.params.id);
    if (!post || post.isDeleted) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const isOwner = post.userId === req.user.id;
    const isAdmin =
      req.user.role === "admin" || req.user.role === "super_admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this post",
      });
    }

    await updatePostItem(post.postId, { isDeleted: true });
    return res.status(200).json({
      success: true,
      message: "Post deleted successfully",
    });
  } catch (error) {
    console.error("[deletePost] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete post",
    });
  }
};

export const hardDeletePost = async (req, res) => {
  try {
    const post = await findPostById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    await docClient.send(
      new DeleteCommand({
        TableName: TABLES.POSTS,
        Key: { postId: post.postId },
      }),
    );

    return res.status(200).json({
      success: true,
      message: "Post permanently deleted",
    });
  } catch (error) {
    console.error("[hardDeletePost] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to permanently delete post",
    });
  }
};

export const getAllPostsAdmin = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const all = await getAllPosts();
    const { items, pagination } = paginate(all, page, limit);
    const posts = await attachCategories(items);

    return res.status(200).json({
      success: true,
      data: { posts, pagination },
    });
  } catch (error) {
    console.error("[getAllPostsAdmin] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch all posts",
    });
  }
};

export const restorePost = async (req, res) => {
  try {
    const post = await findPostById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const restored = await updatePostItem(post.postId, { isDeleted: false });
    return res.status(200).json({
      success: true,
      data: restored,
      message: "Post restored successfully",
    });
  } catch (error) {
    console.error("[restorePost] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to restore post",
    });
  }
};

export const getUserStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const [allPosts, commentsRes, likesRes] = await Promise.all([
      getAllPosts(),
      docClient.send(
        new ScanCommand({
          TableName: TABLES.COMMENTS,
          FilterExpression: "userId = :userId",
          ExpressionAttributeValues: { ":userId": userId },
        }),
      ),
      docClient.send(
        new ScanCommand({
          TableName: TABLES.LIKES,
          FilterExpression: "userId = :userId",
          ExpressionAttributeValues: { ":userId": userId },
        }),
      ),
    ]);

    const userPosts = allPosts.filter((p) => p.userId === userId && !p.isDeleted);
    return res.status(200).json({
      success: true,
      data: {
        totalPosts: userPosts.filter((p) => !p.draft).length,
        totalDrafts: userPosts.filter((p) => p.draft).length,
        totalComments: (commentsRes.Items || []).length,
        totalLikes: (likesRes.Items || []).length,
      },
    });
  } catch (error) {
    console.error("[getUserStats] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch user stats",
    });
  }
};
