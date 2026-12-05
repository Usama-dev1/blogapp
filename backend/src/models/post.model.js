import crypto from "crypto";
import {
  GetCommand,
  PutCommand,
  ScanCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../config/dynamoDb.js";
import { getAllCategories } from "./category.model.js";

export async function createPost({
  title,
  content,
  categoryId,
  userId,
  draft = false,
}) {
  const now = new Date().toISOString();
  const post = {
    postId: crypto.randomUUID(),
    title: title.trim(),
    content: content.trim(),
    categoryId,
    userId,
    draft: Boolean(draft),
    isDeleted: false,
    createdAt: now,
    updatedAt: now,
  };

  await docClient.send(
    new PutCommand({
      TableName: TABLES.POSTS,
      Item: post,
    }),
  );

  return post;
}

export async function findPostById(postId) {
  const { Item } = await docClient.send(
    new GetCommand({
      TableName: TABLES.POSTS,
      Key: { postId },
    }),
  );
  return Item || null;
}

export async function getAllPosts() {
  const { Items = [] } = await docClient.send(
    new ScanCommand({ TableName: TABLES.POSTS }),
  );
  return Items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function updatePost(postId, updates) {
  const fields = { ...updates, updatedAt: new Date().toISOString() };
  const keys = Object.keys(fields);

  const expression = keys.map((k, i) => `#k${i} = :v${i}`).join(", ");
  const names = Object.fromEntries(keys.map((k, i) => [`#k${i}`, k]));
  const values = Object.fromEntries(keys.map((k, i) => [`:v${i}`, fields[k]]));

  const { Attributes } = await docClient.send(
    new UpdateCommand({
      TableName: TABLES.POSTS,
      Key: { postId },
      UpdateExpression: `SET ${expression}`,
      ExpressionAttributeNames: names,
      ExpressionAttributeValues: values,
      ReturnValues: "ALL_NEW",
    }),
  );

  return Attributes;
}

// Replaces Mongoose .populate("categoryId", "title")
export async function attachCategories(posts) {
  const categories = await getAllCategories();
  const categoryMap = new Map(categories.map((c) => [c.categoryId, c]));

  return posts.map((post) => {
    const cat = categoryMap.get(post.categoryId);
    return {
      ...post,
      categoryId: cat
        ? { categoryId: cat.categoryId, title: cat.title }
        : post.categoryId,
    };
  });
}
