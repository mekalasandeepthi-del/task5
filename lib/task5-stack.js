const cdk = require('aws-cdk-lib');
const { Construct } = require('constructs');
const s3 = require('aws-cdk-lib/aws-s3');
const dynamodb = require('aws-cdk-lib/aws-dynamodb');
const lambda = require('aws-cdk-lib/aws-lambda');
const events = require('aws-cdk-lib/aws-events');
const targets = require('aws-cdk-lib/aws-events-targets');
const s3n = require('aws-cdk-lib/aws-s3-notifications');
const iam = require('aws-cdk-lib/aws-iam');
const apigateway = require('aws-cdk-lib/aws-apigateway');

class Task5Stack extends cdk.Stack {
  constructor(scope, id, props) {
    super(scope, id, props);

    // S3 Bucket
    const bucket = new s3.Bucket(this, 'Task5Bucket', {
      versioned: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true
    });

    // DynamoDB Table
    const table = new dynamodb.Table(this, 'Task5Table', {
      partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY
    });

    // Lambda 1 - S3 Event Lambda
    const s3EventLambda = new lambda.Function(this, 'S3EventLambda', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('lambda/s3event')
    });

    // Lambda 2 - Parser Lambda
    const parserLambda = new lambda.Function(this, 'ParserLambda', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('lambda/parser'),
      environment: {
        TABLE_NAME: table.tableName
      }
    });

    // Custom EventBridge Bus
    const eventBus = new events.EventBus(this, 'Task5EventBus', {
      eventBusName: 'task5-custom-bus'
    });

    // API Gateway
    const api = new apigateway.RestApi(this, 'Task5Api', {
      restApiName: 'Task5 API'
    });

    const parseResource = api.root.addResource('parse');

    const parserIntegration = new apigateway.LambdaIntegration(parserLambda);

    parseResource.addMethod('POST', parserIntegration);

    // EventBridge Rule
    const rule = new events.Rule(this, 'Task5Rule', {
      eventBus,
      eventPattern: {
        source: ['task5.s3']
      }
    });

    // EventBridge target -> API Gateway
    rule.addTarget(new targets.LambdaFunction(parserLambda));

    // Permissions
    table.grantWriteData(parserLambda);
    bucket.grantRead(parserLambda);

    s3EventLambda.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ['events:PutEvents'],
        resources: [eventBus.eventBusArn]
      })
    );

    // S3 triggers Lambda for upload/add
    bucket.addEventNotification(
      s3.EventType.OBJECT_CREATED,
      new s3n.LambdaDestination(s3EventLambda)
    );

    // S3 triggers Lambda for delete
    bucket.addEventNotification(
      s3.EventType.OBJECT_REMOVED,
      new s3n.LambdaDestination(s3EventLambda)
    );
  }
}

module.exports = { Task5Stack };