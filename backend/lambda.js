import serverless from "serverless-http";
import app from "./src/app.js";

// Wraps your Express app so AWS Lambda can handle HTTP requests
export const handler = serverless(app);
