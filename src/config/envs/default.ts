export const config = {
    allowedOrigins: process.env.CORS_ALLOWED_ORIGINS.split(",").map(origin => origin.trim()),
    isProduction: process.env.NODE_ENV === "production",
    database: {
        url: `postgresql://${process.env.POSTGRES_USER}:${process.env.POSTGRES_PASSWORD}@${process.env.POSTGRES_HOST}:5432/${process.env.POSTGRES_DB}`,
    },
    redis: {
        url: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`,
    },
    rustfs: {
        url: `http://${process.env.RUSTFS_HOST}:9000`,
        accessKey: process.env.RUSTFS_ACCESS_KEY,
        secretKey: process.env.RUSTFS_SECRET_KEY,
        bucket: process.env.RUSTFS_BUCKET_NAME,
        region: "us-east-1",
    },
    email: {
        resendApiKey: process.env.RESEND_API_KEY,
        from: process.env.RESEND_EMAIL_FROM,
    },
    admin: {
        email: process.env.ADMIN_EMAIL,
        name: process.env.ADMIN_NAME,
        password: process.env.ADMIN_PASSWORD,
    },
};
