export const config = {
    database: {
        migrationOnStart: process.env.MIGRATION_ON_START === "true",
    },
};
