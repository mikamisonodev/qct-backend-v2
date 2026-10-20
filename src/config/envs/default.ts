export const config = {
    allowedOrigins: process.env.CORS_ALLOWED_ORIGINS.split(",").map(origin => origin.trim()),
    isProduction: process.env.NODE_ENV === "production",
    rustfs: {
        region: "us-east-1",
    },
};
