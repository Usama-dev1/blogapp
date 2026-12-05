import crypto from "crypto";
import {
  DeleteCommand,
  GetCommand,
  PutCommand,
  ScanCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../config/dynamoDb.js";

export async function getCommentsByPostId(postId) {
  const { Items = [] } = await docClient.send(
    new ScanCommand({
      TableName: TABLES.COMMENTS,
      FilterExpression: "postId = :postId",
      ExpressionAttributeValues: { ":postId": postId },
    }),
  );
  return Items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function findCommentById(commentId) {
  const { Item } = await docClient.send(
    new GetCommand({
      TableName: TABLES.COMMENTS,
      Key: { commentId },
    }),
  );
  return Item || null;
}

export async function createComment({ postId, userId, content }) {
  const now = new Date().toISOString();
  const comment = {
    commentId: crypto.randomUUID(),
    postId,
    userId,
    content: content.trim(),
    createdAt: now,
    updatedAt: now,
  };

  await docClient.send(
    new PutCommand({
      TableName: TABLES.COMMENTS,
      Item: comment,
    }),
  );

  return comment;
}

export async function updateComment(commentId, content) {
  const { Attributes } = await docClient.send(
    new UpdateCommand({
      TableName: TABLES.COMMENTS,
      Key: { commentId },
      UpdateExpression: "SET #content = :content, #updatedAt = :updatedAt",
      ExpressionAttributeNames: {
        "#content": "content",
        "#updatedAt": "updatedAt",
      },
      ExpressionAttributeValues: {
        ":content": content.trim(),
        ":updatedAt": new Date().toISOString(),
      },
      ReturnValues: "ALL_NEW",
    }),
  );

  return Attributes;
}

export async function deleteComment(commentId) {
  const { Attributes } = await docClient.send(
    new DeleteCommand({
      TableName: TABLES.COMMENTS,
      Key: { commentId },
      ReturnValues: "ALL_OLD",
    }),
  );
  return Attributes || null;
}
