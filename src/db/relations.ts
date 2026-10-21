import { defineRelations } from "drizzle-orm";

import * as schemas from "./schemas/index.js";

export const relations = defineRelations(schemas, t => ({
    user: {
        sessions: t.many.session({ from: t.user.id, to: t.session.userId }),
        accounts: t.many.account({ from: t.user.id, to: t.account.userId }),
        pois: t.many.poi({ from: t.user.id, to: t.poi.ownerId }),
        menus: t.many.poiMenu({ from: t.user.id, to: t.poiMenu.ownerId }),
        poiSubmissions: t.many.poiSubmission({ from: t.user.id, to: t.poiSubmission.ownerId }),
        ownerNotifications: t.many.ownerNotification({
            from: t.user.id,
            to: t.ownerNotification.userId,
        }),
        ownerRegistrations: t.many.ownerRegistration({
            from: t.user.id,
            to: t.ownerRegistration.userId,
        }),
        impersonatedSessions: t.many.session({ from: t.user.id, to: t.session.impersonatedBy }),
    },
    poi: {
        localizations: t.many.poiLocalization({ from: t.poi.id, to: t.poiLocalization.poiId }),
        menu: t.one.poiMenu({ from: t.poi.menuId, to: t.poiMenu.id }),
        owner: t.one.user({ from: t.poi.ownerId, to: t.user.id }),
    },
    poiLocalization: {
        poi: t.one.poi({ from: t.poiLocalization.poiId, to: t.poi.id }),
    },
    poiMenu: {
        pois: t.many.poi({ from: t.poiMenu.id, to: t.poi.menuId }),
        owner: t.one.user({ from: t.poiMenu.ownerId, to: t.user.id }),
        localizations: t.many.poiMenuLocalization({
            from: t.poiMenu.id,
            to: t.poiMenuLocalization.menuId,
        }),
    },
    poiMenuLocalization: {
        poiMenu: t.one.poiMenu({ from: t.poiMenuLocalization.menuId, to: t.poiMenu.id }),
    },
    poiSubmission: {
        menu: t.one.poiMenu({ from: t.poiSubmission.menuId, to: t.poiMenu.id }),
        owner: t.one.user({ from: t.poiSubmission.ownerId, to: t.user.id }),
        poi: t.one.poi({ from: t.poiSubmission.poiId, to: t.poi.id }),
        notifications: t.many.ownerNotification({
            from: t.poiSubmission.id,
            to: t.ownerNotification.submissionId,
        }),
    },
    ownerNotification: {
        owner: t.one.user({ from: t.ownerNotification.userId, to: t.user.id }),
        submission: t.one.poiSubmission({
            from: t.ownerNotification.submissionId,
            to: t.poiSubmission.id,
        }),
    },
    ownerRegistration: {
        owner: t.one.user({ from: t.ownerRegistration.userId, to: t.user.id }),
    },
    session: {
        user: t.one.user({ from: t.session.userId, to: t.user.id }),
        impersonatedUser: t.one.user({ from: t.session.impersonatedBy, to: t.user.id }),
    },
    account: {
        user: t.one.user({ from: t.account.userId, to: t.user.id }),
    },
}));
