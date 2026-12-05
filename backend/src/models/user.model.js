import crypto from "crypto";
import {
  GetCommand,
  PutCommand,
  QueryCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../config/dynamoDb.js";

// Look up a single user by their primary key (userId)
export async function findUserById(userId) {
  const { Item } = await docClient.send(
    new GetCommand({
      TableName: TABLES.USERS,
      Key: { userId },
    }),
  );
  return Item || null;
}

// Look up a user by email using the EmailIndex Global Secondary Index
export async function findUserByEmail(email) {
  const { Items } = await docClient.send(
    new QueryCommand({
      TableName: TABLES.USERS,
      IndexName: "EmailIndex",
      KeyConditionExpression: "email = :email",
      ExpressionAttributeValues: {
        ":email": email.toLowerCase().trim(),
      },
      Limit: 1,
    }),
  );
  return Items?.[0] || null;
}

// Create a new user item in DynamoDB
export async function createUser({
  username,
  email,
  password,
  role = "user",
  refreshTokenHash = null,
}) {
  const now = new Date().toISOString();
  const user = {
    userId: crypto.randomUUID(),
    username: username.trim(),
    email: email.toLowerCase().trim(),
    password,
    role,
    refreshTokenHash,
    isDeleted: false,
    createdAt: now,
    updatedAt: now,
  };

  await docClient.send(
    new PutCommand({
      TableName: TABLES.USERS,
      Item: user,
    }),
  );

  return user;
}

// Update specific fields on a user (e.g. refreshTokenHash, password, isDeleted)
export async function updateUser(userId, updates) {
  const fields = { ...updates, updatedAt: new Date().toISOString() };
  const keys = Object.keys(fields);

  const expression = keys.map((k, i) => `#k${i} = :v${i}`).join(", ");
  const names = Object.fromEntries(keys.map((k, i) => [`#k${i}`, k]));
  const values = Object.fromEntries(keys.map((k, i) => [`:v${i}`, fields[k]]));

  const { Attributes } = await docClient.send(
    new UpdateCommand({
      TableName: TABLES.USERS,
      Key: { userId },
      UpdateExpression: `SET ${expression}`,
      ExpressionAttributeNames: names,
      ExpressionAttributeValues: values,
      ReturnValues: "ALL_NEW",
    }),
  );

  return Attributes;
}
