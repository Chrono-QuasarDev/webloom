import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { emailOTP, organization } from "better-auth/plugins";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { db } from "#/db";

export const auth = betterAuth({
	database: drizzleAdapter(db, { provider: "sqlite" }),
	plugins: [
		emailOTP({
			async sendVerificationOTP({ email, otp, type }) {
				console.log({ email, otp, type });
			},
			storeOTP: "hashed",
		}),
		organization(),
		tanstackStartCookies(),
	],
});
