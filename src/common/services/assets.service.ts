import {
    CreateBucketCommand,
    DeleteObjectCommand,
    DeleteObjectsCommand,
    HeadBucketCommand,
    PutBucketPolicyCommand,
    PutObjectCommand,
    PutPublicAccessBlockCommand,
    S3Client,
    S3ServiceException,
} from "@aws-sdk/client-s3";
import { Injectable, Logger } from "@nestjs/common";
import type { StreamingBlobPayloadInputTypes } from "@smithy/types";

import { ConfigService } from "./config.service.js";

@Injectable()
export class AssetsService extends S3Client {
    constructor(private readonly configService: ConfigService) {
        super({
            region: configService.get("rustfs.region"),
            endpoint: configService.get("rustfs.url"),
            credentials: {
                accessKeyId: configService.get("rustfs.accessKey"),
                secretAccessKey: configService.get("rustfs.secretKey"),
            },
            forcePathStyle: true,
        });

        this.initBucket();
    }

    public async upload(data: StreamingBlobPayloadInputTypes, contentType: string, path: string) {
        const putObjectCommand = new PutObjectCommand({
            Bucket: this.configService.get("rustfs.bucket"),
            ContentType: contentType,
            Body: data,
            Key: path,
        });

        return this.send(putObjectCommand);
    }

    public async delete(path: string) {
        const deleteObjectCommand = new DeleteObjectCommand({
            Bucket: this.configService.get("rustfs.bucket"),
            Key: path,
        });

        return this.send(deleteObjectCommand);
    }

    public async deleteMany(paths: string[]) {
        const deleteObjectsCommand = new DeleteObjectsCommand({
            Bucket: this.configService.get("rustfs.bucket"),
            Delete: {
                Objects: paths.map(path => ({ Key: path })),
            },
        });

        return this.send(deleteObjectsCommand);
    }

    private async initBucket() {
        const Bucket = this.configService.get("rustfs.bucket");

        try {
            await this.send(new HeadBucketCommand({ Bucket }));

            return Logger.log(`Bucket "${Bucket}" already exists.`, "S3Service");
        } catch (error) {
            if (
                error instanceof S3ServiceException &&
                (error.$metadata?.httpStatusCode === 404 || error.name === "NotFound")
            ) {
                Logger.log(`Bucket "${Bucket}" does not exist. Creating...`, "S3Service");

                await this.send(new CreateBucketCommand({ Bucket }));

                Logger.log(`Bucket "${Bucket}" created successfully.`, "S3Service");
                Logger.log(
                    `Setting public access block and bucket policy for "${Bucket}"...`,
                    "S3Service",
                );

                await this.send(
                    new PutPublicAccessBlockCommand({
                        Bucket,
                        PublicAccessBlockConfiguration: {
                            BlockPublicAcls: true, // Keep ACLs disabled (AWS best practice)
                            IgnorePublicAcls: true,
                            BlockPublicPolicy: false, // Allow public bucket policies
                            RestrictPublicBuckets: false, // Allow public bucket access
                        },
                    }),
                );
                Logger.log(`Public access block set for "${Bucket}".`, "S3Service");

                Logger.log(`Setting bucket policy for "${Bucket}"...`, "S3Service");
                await this.send(
                    new PutBucketPolicyCommand({
                        Bucket,
                        Policy: JSON.stringify({
                            Version: "2012-10-17",
                            Statement: [
                                {
                                    Sid: "PublicReadGetObject",
                                    Effect: "Allow",
                                    Principal: "*",
                                    Action: ["s3:GetObject"],
                                    Resource: [`arn:aws:s3:::${Bucket}/*`],
                                },
                            ],
                        }),
                    }),
                );

                Logger.log(`Bucket policy set for "${Bucket}".`, "S3Service");

                return Logger.log(`Bucket "${Bucket}" initialized successfully.`, "S3Service");
            }

            throw error;
        }
    }
}
