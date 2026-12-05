import crypto from "crypto";
import {
  DeleteCommand,
  GetCommand,
  PutCommand,
  ScanCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { docClient, TABLES } from "../config/dynamoDb.js";

export async function getAllCategories() {
  const { Items = [] } = await docClient.send(
    new ScanCommand({ TableName: TABLES.CATEGORIES }),
  );
  return Items.sort((a, b) => a.title.localeCompare(b.title));
}

export async function findCategoryById(categoryId) {
  const { Item } = await docClient.send(
    new GetCommand({
      TableName: TABLES.CATEGORIES,
      Key: { categoryId },
    }),
  );
  return Item || null;
}

export async function createCategory({ title, description }) {
  const now = new Date().toISOString();
  const category = {
    categoryId: crypto.randomUUID(),
    title: title.trim(),
    description: description.trim(),
    createdAt: now,
    updatedAt: now,
  };

  await docClient.send(
    new PutCommand({
      TableName: TABLES.CATEGORIES,
      Item: category,
    }),
  );

  return category;
}

export async function updateCategory(categoryId, updates) {
  const fields = { ...updates, updatedAt: new Date().toISOString() };
  const keys = Object.keys(fields);

  const expression = keys.map((k, i) => `#k${i} = :v${i}`).join(", ");
  const names = Object.fromEntries(keys.map((k, i) => [`#k${i}`, k]));
  const values = Object.fromEntries(keys.map((k, i) => [`:v${i}`, fields[k]]));

  const { Attributes } = await docClient.send(
    new UpdateCommand({
      TableName: TABLES.CATEGORIES,
      Key: { categoryId },
      UpdateExpression: `SET ${expression}`,
      ExpressionAttributeNames: names,
      ExpressionAttributeValues: values,
      ReturnValues: "ALL_NEW",
    }),
  );

  return Attributes;
}

export async function deleteCategory(categoryId) {
  const { Attributes } = await docClient.send(
    new DeleteCommand({
      TableName: TABLES.CATEGORIES,
      Key: { categoryId },
      ReturnValues: "ALL_OLD",
    }),
  );
  return Attributes || null;
}
