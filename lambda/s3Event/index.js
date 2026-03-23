const { EventBridgeClient,nd } = require("@aws-sdk/client-eventbridge");
 PutEventsComma
const client = new EventBridgeClient({});

exports.handler = async (event) => {
  console.log("Received S3 event:", JSON.stringify(event, null, 2));

  for (const record of event.Records || []) {
    const bucketName = record.s3.bucket.name;
    const fileKey = decodeURIComponent(record.s3.object.key.replace(/\+/g, " "));
    const eventName = record.eventName;

    const result = await client.send(
      new PutEventsCommand({
        Entries: [
          {
            Source: "task5.s3",
            DetailType: "FileUploaded",
            EventBusName: "task5-custom-bus",
            Detail: JSON.stringify({
              bucketName,
              fileKey,
              eventName,
            }),
          },
        ],
      })
    );

    console.log("PutEvents result:", JSON.stringify(result, null, 2));
  }

  return {
    statusCode: 200,
    body: JSON.stringify("Event sent to EventBridge"),
  };
};