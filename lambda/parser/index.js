const { S3Client, GetObjectCommand } = require("@aws-sdk/client-s3");
const {
  DynamoDBClient,
  PutItemCommand,
  ScanCommand,
  DeleteItemCommand,
} = require("@aws-sdk/client-dynamodb");

const s3 = new S3Client({});
const dynamo = new DynamoDBClient({});

exports.handler = async (event) => {
  console.log("Parser Lambda triggered:", JSON.stringify(event, null, 2));

  const bodyData = event.body ? JSON.parse(event.body) : event;
  const detail = bodyData.detail || bodyData;

  // ✅ HANDLE DELETE EVENT
  if (detail.eventName && detail.eventName.includes("ObjectRemoved")) {
    console.log("Delete event received");

    const scanResult = await dynamo.send(
      new ScanCommand({
        TableName: process.env.TABLE_NAME,
        FilterExpression: "fileName = :f",
        ExpressionAttributeValues: {
          ":f": { S: detail.fileKey },
        },
      })
    );

    if (scanResult.Items && scanResult.Items.length > 0) {
      const id = scanResult.Items[0].id.S;

      await dynamo.send(
        new DeleteItemCommand({
          TableName: process.env.TABLE_NAME,
          Key: {
            id: { S: id },
          },
        })
      );

      console.log("Deleted from DynamoDB");
    } else {
      console.log("No matching item found in DynamoDB");
    }

    return {
      statusCode: 200,
      body: JSON.stringify("Delete handled"),
    };
  }

  // ✅ HANDLE UPLOAD EVENT
  const bucketName = detail.bucketName;
  const fileKey = detail.fileKey;

  if (!bucketName || !fileKey) {
    return {
      statusCode: 400,
      body: JSON.stringify("Missing bucketName or fileKey"),
    };
  }

  const response = await s3.send(
    new GetObjectCommand({
      Bucket: bucketName,
      Key: fileKey,
    })
  );

  const content = await streamToString(response.Body);

  await dynamo.send(
    new PutItemCommand({
      TableName: process.env.TABLE_NAME,
      Item: {
        id: { S: Date.now().toString() },
        fileName: { S: fileKey },
        content: { S: content },
      },
    })
  );

  console.log("Stored in DynamoDB");

  return {
    statusCode: 200,
    body: JSON.stringify("File parsed and stored successfully"),
  };
};

const streamToString = (stream) =>
  new Promise((resolve, reject) => {
    const chunks = [];
    stream.on("data", (chunk) => chunks.push(chunk));
    stream.on("error", reject);
    stream.on("end", () =>
      resolve(Buffer.concat(chunks).toString("utf-8"))
    );
  });