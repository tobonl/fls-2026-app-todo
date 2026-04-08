import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import bcrypt from "bcryptjs";

// Parse CLI args: --region <region> --table <table>
const args = process.argv.slice(2);
let region = "eu-central-1";
let table = "users";

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--region" && args[i + 1]) {
    region = args[i + 1];
    i++;
  } else if (args[i] === "--table" && args[i + 1]) {
    table = args[i + 1];
    i++;
  }
}

console.log(`Seeding table "${table}" in region "${region}"...`);

const ddbClient = new DynamoDBClient({ region });
const docClient = DynamoDBDocumentClient.from(ddbClient);

const passwordHash = await bcrypt.hash("passw0rd", 10);

await docClient.send(
  new PutCommand({
    TableName: table,
    Item: {
      userId: "user-001",
      username: "user",
      passwordHash,
    },
  })
);

console.log('Seed complete: user "user" (userId: user-001) inserted into', table);
