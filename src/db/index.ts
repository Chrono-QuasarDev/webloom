import { drizzle } from "drizzle-orm/libsql";
import * as authSchema from "./auth-schema.ts";
import * as schema from "./schema.ts";

export const db = drizzle({
	connection: {
		url: process.env.DATABASE_URL!,
		authToken: process.env.TURSO_AUTH_TOKEN!,
	},
	schema: { ...schema, ...authSchema },
});
