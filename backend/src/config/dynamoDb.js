import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

// DynamoDBClient handles the low-level AWS connection (region + credentials from env or IAM role)
const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "ap-southeast-2",
});

// DynamoDBDocumentClient lets us read/write plain JS objects instead of DynamoDB's { S: "..." } format
export const docClient = DynamoDBDocumentClient.from(client, {
  marshallOptions: {
    removeUndefinedValues: true,
  },
});

export const TABLES = {
  USERS: "blog_users",
  POSTS: "blog_posts",
  CATEGORIES: "blog_categories",
  COMMENTS: "blog_comments",
  LIKES: "blog_likes",
};
