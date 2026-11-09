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
        visits: t.many.poiVisit({ from: t.poi.id, to: t.poiVisit.poiId }),
        localizationListens: t.many.poiLocalizationListen({
            from: t.poi.id,
            to: t.poiLocalizationListen.poiId,
        }),
        menu: t.one.poiMenu({ from: t.poi.menuId, to: t.poiMenu.id }),
        owner: t.one.user({ from: t.poi.ownerId, to: t.user.id }),
    },
    poiVisit: {
        poi: t.one.poi({ from: t.poiVisit.poiId, to: t.poi.id }),
    },
    poiLocalization: {
        poi: t.one.poi({ from: t.poiLocalization.poiId, to: t.poi.id }),
        listens: t.many.poiLocalizationListen({
            from: [t.poiLocalization.poiId, t.poiLocalization.language],
            to: [t.poiLocalizationListen.poiId, t.poiLocalizationListen.language],
        }),
    },
    poiLocalizationListen: {
        poi: t.one.poi({ from: t.poiLocalizationListen.poiId, to: t.poi.id }),
        localization: t.one.poiLocalization({
            from: [t.poiLocalizationListen.poiId, t.poiLocalizationListen.language],
            to: [t.poiLocalization.poiId, t.poiLocalization.language],
        }),
    },
    poiMenu: {
        pois: t.many.poi({ from: t.poiMenu.id, to: t.poi.menuId }),
        visits: t.many.poiMenuVisit({ from: t.poiMenu.id, to: t.poiMenuVisit.menuId }),
        owner: t.one.user({ from: t.poiMenu.ownerId, to: t.user.id }),
        localizations: t.many.poiMenuLocalization({
            from: t.poiMenu.id,
            to: t.poiMenuLocalization.menuId,
        }),
    },
    poiMenuVisit: {
        menu: t.one.poiMenu({ from: t.poiMenuVisit.menuId, to: t.poiMenu.id }),
    },
    poiMenuLocalization: {
        poiMenu: t.one.poiMenu({ from: t.poiMenuLocalization.menuId, to: t.poiMenu.id }),
    },
    poiSubmission: {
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
