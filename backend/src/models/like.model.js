import {
  DeleteCommand,
  GetCommand,
  PutCommand,
  ScanCommand,
} from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../config/dynamoDb.js";

export async function getLikesByPostId(postId) {
  const { Items = [] } = await docClient.send(
    new ScanCommand({
      TableName: TABLES.LIKES,
      FilterExpression: "postId = :postId",
      ExpressionAttributeValues: { ":postId": postId },
    }),
  );
  return Items;
}

export async function createLike({ postId, userId }) {
  const likeId = `${postId}#${userId}`;
  const existing = await docClient.send(
    new GetCommand({
      TableName: TABLES.LIKES,
      Key: { likeId },
    }),
  );
  if (existing.Item) {
    const err = new Error("Already liked");
    err.code = "DUPLICATE_LIKE";
    throw err;
  }

  const like = {
    likeId,
    postId,
    userId,
    createdAt: new Date().toISOString(),
  };

  await docClient.send(
    new PutCommand({
      TableName: TABLES.LIKES,
      Item: like,
    }),
  );

  return like;
}

export async function removeLike({ postId, userId }) {
  const likeId = `${postId}#${userId}`;
  const { Attributes } = await docClient.send(
    new DeleteCommand({
      TableName: TABLES.LIKES,
      Key: { likeId },
      ReturnValues: "ALL_OLD",
    }),
  );
  return Attributes || null;
}
