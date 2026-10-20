import { defineRelations } from "drizzle-orm";

import * as schemas from "./schemas/index.js";

export const relations = defineRelations(schemas, t => ({
    user: {
        sessions: t.many.session({ from: t.user.id, to: t.session.userId }),
        accounts: t.many.account({ from: t.user.id, to: t.account.userId }),
    },
    session: {
        user: t.one.user({ from: t.session.userId, to: t.user.id }),
    },
    account: {
        user: t.one.user({ from: t.account.userId, to: t.user.id }),
    },
}));
