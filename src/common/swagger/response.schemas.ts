import type { SchemaObject } from "@nestjs/swagger";

const dateTime: SchemaObject = { type: "string", format: "date-time" };
const id: SchemaObject = { type: "string", format: "uuid" };
const location: SchemaObject = {
    type: "object",
    properties: {
        x: { type: "number", description: "Kinh độ (longitude)" },
        y: { type: "number", description: "Vĩ độ (latitude)" },
    },
    required: ["x", "y"],
};

const localization: SchemaObject = {
    type: "object",
    properties: {
        language: { type: "string", example: "en" },
        description: { type: "string" },
        audioPath: { type: "string", nullable: true },
    },
    required: ["language", "description"],
};

export const poiSummaryResponse: SchemaObject = {
    type: "object",
    properties: {
        id,
        name: { type: "string" },
        description: { type: "string" },
        images: { type: "array", items: { type: "string" } },
        location,
        geofenceRadius: { type: "integer", minimum: 1 },
        createdAt: dateTime,
    },
    required: ["id", "name", "description", "images", "location", "geofenceRadius", "createdAt"],
};

export const poiDetailResponse: SchemaObject = {
    ...poiSummaryResponse,
    properties: {
        ...poiSummaryResponse.properties,
        localizations: { type: "array", items: localization },
    },
    required: [...(poiSummaryResponse.required ?? []), "localizations"],
};

export const nearbyPoiResponse: SchemaObject = {
    ...poiSummaryResponse,
    properties: {
        ...poiSummaryResponse.properties,
        menu: {
            type: "object",
            properties: {
                id,
                name: { type: "string" },
                image: { type: "string" },
                description: { type: "string" },
                address: { type: "string" },
            },
            required: ["id", "name", "image", "description", "address"],
        },
    },
    required: [...(poiSummaryResponse.required ?? []), "menu"],
};

export const ownerPoiResponse: SchemaObject = {
    ...poiSummaryResponse,
    properties: {
        ...poiSummaryResponse.properties,
        audioPriority: { type: "integer" },
        activationRequest: { type: "boolean" },
        audioStatus: { type: "string", enum: ["processing", "completed", "failed"] },
        isActive: { type: "boolean" },
        updatedAt: dateTime,
    },
    required: [
        ...(poiSummaryResponse.required ?? []),
        "audioPriority",
        "activationRequest",
        "audioStatus",
        "isActive",
        "updatedAt",
    ],
};

export const ownerPoiDetailResponse: SchemaObject = {
    ...ownerPoiResponse,
    properties: {
        ...ownerPoiResponse.properties,
        localizations: { type: "array", items: localization },
        menu: {
            type: "object",
            properties: {
                id,
                name: { type: "string" },
                image: { type: "string" },
            },
            required: ["id", "name", "image"],
        },
    },
    required: [...(ownerPoiResponse.required ?? []), "localizations", "menu"],
};

export const menuSummaryResponse: SchemaObject = {
    type: "object",
    properties: {
        id,
        description: { type: "string" },
        name: { type: "string" },
        image: { type: "string" },
        createdAt: dateTime,
    },
    required: ["id", "name", "description", "image", "createdAt"],
};

export const menuDetailResponse: SchemaObject = {
    ...menuSummaryResponse,
    properties: {
        ...menuSummaryResponse.properties,
        address: { type: "string" },
        localizations: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    language: { type: "string" },
                    description: { type: "string" },
                },
                required: ["language", "description"],
            },
        },
    },
    required: [...(menuSummaryResponse.required ?? []), "address", "localizations"],
};

export const ownerMenuResponse: SchemaObject = {
    ...menuSummaryResponse,
    properties: { ...menuSummaryResponse.properties, address: { type: "string" } },
    required: [...(menuSummaryResponse.required ?? []), "address"],
};

export const notificationResponse: SchemaObject = {
    type: "object",
    properties: {
        id,
        userId: { type: "string" },
        submissionId: id,
        message: { type: "string" },
        adminNote: { type: "string", nullable: true },
        isRead: { type: "boolean" },
        createdAt: dateTime,
    },
    required: ["id", "userId", "submissionId", "message", "isRead", "createdAt"],
};

export const progressEventResponse: SchemaObject = {
    type: "object",
    properties: {
        type: { type: "string", enum: ["progress", "completed", "failed"] },
        poiId: id,
        menuId: id,
        progress: { type: "number", minimum: 0, maximum: 100 },
    },
    required: ["type"],
};

export const createdPoiResponse: SchemaObject = {
    type: "object",
    properties: {
        id,
        name: { type: "string" },
        description: { type: "string" },
        location,
        geofenceRadius: { type: "integer", minimum: 1 },
    },
    required: ["id", "name", "description", "location", "geofenceRadius"],
};

export const createdMenuResponse: SchemaObject = {
    ...createdPoiResponse,
    properties: {
        id,
        name: { type: "string" },
        image: { type: "string" },
        address: { type: "string" },
        description: { type: "string" },
    },
    required: ["id", "name", "image", "address", "description"],
};

export const adminPoiSubmissionResponse: SchemaObject = {
    type: "object",
    properties: {
        id,
        name: { type: "string", nullable: true },
        description: { type: "string", nullable: true },
        addedImages: { type: "array", items: { type: "string" } },
        removedImages: { type: "array", items: { type: "string" } },
        location,
        action: { type: "string", enum: ["activation", "update", "delete"] },
        audioPriority: { type: "integer", nullable: true },
        geofenceRadius: { type: "integer", nullable: true, minimum: 1 },
        poiId: id,
        ownerId: { type: "string" },
        menuId: { ...id, nullable: true },
        status: { type: "string", enum: ["pending", "approved", "rejected"] },
        adminNote: { type: "string", nullable: true },
        createdAt: dateTime,
        owner: {
            type: "object",
            properties: {
                id: { type: "string" },
                name: { type: "string" },
                image: { type: "string", nullable: true },
            },
            required: ["id", "name"],
        },
    },
    required: [
        "id",
        "addedImages",
        "removedImages",
        "action",
        "poiId",
        "ownerId",
        "status",
        "createdAt",
        "owner",
    ],
};

export const ownerPoiSubmissionResponse: SchemaObject = {
    type: "object",
    properties: {
        id,
        status: { type: "string", enum: ["pending", "approved", "rejected"] },
        action: { type: "string", enum: ["activation", "update", "delete"] },
        createdAt: dateTime,
        poi: {
            type: "object",
            properties: {
                name: { type: "string" },
            },
            required: ["name"],
        },
        menu: {
            type: "object",
            nullable: true,
            properties: {
                name: { type: "string" },
            },
            required: ["name"],
        },
    },
    required: ["id", "status", "action", "createdAt", "poi"],
};

export const ownerPoiSubmissionDetailResponse: SchemaObject = {
    type: "object",
    properties: {
        id,
        name: { type: "string", nullable: true },
        description: { type: "string", nullable: true },
        status: { type: "string", enum: ["pending", "approved", "rejected"] },
        action: { type: "string", enum: ["activation", "update", "delete"] },
        createdAt: dateTime,
        location: { ...location, nullable: true },
        addedImages: { type: "array", items: { type: "string" } },
        removedImages: { type: "array", items: { type: "string" } },
        audioPriority: { type: "integer", nullable: true },
        geofenceRadius: { type: "integer", nullable: true, minimum: 1 },
        adminNote: { type: "string", nullable: true },
        poi: {
            type: "object",
            properties: {
                id,
                name: { type: "string" },
                description: { type: "string" },
                createdAt: dateTime,
                location,
                audioPriority: { type: "integer" },
                geofenceRadius: { type: "integer" },
                audioStatus: { type: "string" },
                images: { type: "array", items: { type: "string" } },
            },
            required: [
                "id",
                "name",
                "description",
                "createdAt",
                "location",
                "audioPriority",
                "geofenceRadius",
                "audioStatus",
                "images",
            ],
        },
        menu: {
            type: "object",
            nullable: true,
            properties: {
                id,
                address: { type: "string" },
                name: { type: "string" },
                description: { type: "string" },
                image: { type: "string" },
                translateStatus: { type: "string" },
                createdAt: dateTime,
            },
            required: [
                "id",
                "address",
                "name",
                "description",
                "image",
                "translateStatus",
                "createdAt",
            ],
        },
    },
    required: ["id", "status", "action", "createdAt", "addedImages", "removedImages", "poi"],
};

export const adminPoiResponse: SchemaObject = {
    type: "object",
    properties: {
        ...poiDetailResponse.properties,
        owner: {
            type: "object",
            properties: {
                id: { type: "string" },
                name: { type: "string" },
                image: { type: "string", nullable: true },
                email: { type: "string", format: "email" },
                createdAt: dateTime,
                emailVerified: { type: "boolean" },
            },
            required: ["id", "name", "email", "createdAt", "emailVerified"],
        },
        menu: {
            type: "object",
            properties: {
                id,
                address: { type: "string" },
                description: { type: "string" },
                image: { type: "string" },
                name: { type: "string" },
            },
            required: ["id", "address", "description", "image", "name"],
        },
    },
};

export const ownerRegistrationResponse: SchemaObject = {
    type: "object",
    properties: {
        id,
        userId: { type: "string" },
        businessName: { type: "string" },
        businessAddress: { type: "string" },
        businessPhone: { type: "string" },
        status: { type: "string", enum: ["pending", "approved", "rejected"] },
        adminNote: { type: "string", nullable: true },
        createdAt: dateTime,
        updatedAt: dateTime,
        owner: {
            type: "object",
            properties: {
                id: { type: "string" },
                name: { type: "string" },
                image: { type: "string", nullable: true },
            },
            required: ["id", "name"],
        },
    },
    required: [
        "id",
        "userId",
        "businessName",
        "businessAddress",
        "businessPhone",
        "status",
        "createdAt",
        "updatedAt",
        "owner",
    ],
};

export const ownerRegistrationDetailResponse: SchemaObject = {
    type: "object",
    properties: {
        id,
        businessName: { type: "string", example: "Quán Cơm Tấm Bụi Sài Gòn" },
        businessAddress: {
            type: "string",
            example: "123 Đường Nguyễn Tất Thành, Quận 4",
        },
        businessPhone: { type: "string", example: "0901234567" },
        status: { type: "string", enum: ["pending", "approved", "rejected"] },
        adminNote: { type: "string", nullable: true },
        createdAt: dateTime,
    },
    required: ["id", "businessName", "businessAddress", "businessPhone", "status", "createdAt"],
};
