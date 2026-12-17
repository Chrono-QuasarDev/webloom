import { authClient } from "#/lib/auth-client";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Lock, RefreshCcwIcon } from "lucide-react";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/login")({
	component: Login,
});

function Login() {
	const [email, setEmail] = useState("");
	const [otp, setOtp] = useState("");
	const [step, setStep] = useState("email");
	const [cooldown, setCooldown] = useState(0);
	const [otpFocused, setOtpFocused] = useState(false);
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);

	const navigate = useNavigate();

	const sendOtp = async () => {
		if (loading || cooldown > 0) return;

		setError("");
		setOtp("");
		setLoading(true);

		const { error } = await authClient.emailOtp.sendVerificationOtp({
			email,
			type: "sign-in",
		});

		setLoading(false);

		if (error) {
			setError(error.message ?? "Failed to send verification code");
			return;
		}
		setCooldown(30);
		setStep("otp");
	};

	const handleOtpSend = async (e: React.SubmitEvent) => {
		e.preventDefault();
		await sendOtp();
	};

	const handleSignIn = async (e: React.SubmitEvent) => {
		e.preventDefault();
		if (loading) return;

		setError("");
		setLoading(true);

		const { error } = await authClient.signIn.emailOtp({
			email,
			otp,
		});
		setLoading(false);

		if (error) {
			setError(error.message ?? "Otp expired");
			return;
		}

		navigate({ to: "/" });
		console.log("You are logged in!");
	};

	const handleEmailEdit = () => {
		setStep("email");
		setCooldown(0);
		setOtp("");
		setError("");
	};

	useEffect(() => {
		if (cooldown <= 0) return;
		const t = setTimeout(() => setCooldown((prev) => prev - 1), 1000);
		return () => clearTimeout(t);
	}, [cooldown]);

	return (
		<main className="relative min-h-dvh flex flex-col items-center justify-center px-4 py-12 bg-[#fafbfe] overflow-hidden">
			<div className="flex items-center gap-1 mb-4">
				<div className="flex">
					<img src="/webloom.svg" alt="Webloom logo" />
				</div>
				<span className="text-2xl font-bold tracking-tight uppercase text-slate-900">
					Webloom
				</span>
			</div>
			<div className="w-full max-w-md rounded-2xl bg-white p-8 border border-slate-200/80 shadow-[0_12px_40px_-12px_rgba(15,23,42,0.08)]">
				{step === "email" ? (
					<form
						onSubmit={handleOtpSend}
						className="flex flex-col gap-2 justify-center"
					>
						<h1 className="text-2xl font-bold tracking-tight text-slate-900">
							Welcome
						</h1>
						<p className="mb-4 text-sm text-slate-500">
							Enter your email to get a one-time login code
						</p>

						<div className="flex flex-col gap-1.5">
							<label
								htmlFor="email"
								className="text-xs font-semibold text-slate-800"
							>
								Email address
							</label>
							<input
								type="email"
								name="email"
								id="email"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								placeholder="you@company.com"
								autoComplete="email"
								autoCapitalize="none"
								spellCheck={false}
								enterKeyHint="send"
								required
								className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:border-indigo-500 focus-visible:ring-3 focus-visible:ring-indigo-500/15"
							/>
							{error && (
								<p
									role="alert"
									className="mt-4 rounded-lg border border-red-200 bg-red-50 py-2 px-4 text-sm text-red-700"
								>
									{error}
								</p>
							)}
							<button
								type="submit"
								disabled={loading}
								className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#4338ea] px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#4338ca] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/30 disabled:pointer-events-none disabled:opacity-60 cursor-pointer"
							>
								{loading ? "Sending..." : "Send Code"}{" "}
								<ArrowRight className="size-4" aria-hidden="true" />
							</button>
						</div>
					</form>
				) : (
					<form
						onSubmit={handleSignIn}
						className="flex flex-col justify-center gap-2"
					>
						<h1 className="text-2xl font-bold tracking-tight text-slate-900">
							Check your email
						</h1>
						<p className="mb-4 text-sm text-slate-500">
							We sent a 6-digit code to{" "}
							<span className="font-medium text-slate-900">{email}</span>. Enter
							it below.
						</p>

						<div className="flex flex-col gap-2">
							<label
								htmlFor="otp"
								className="text-sm font-semibold text-slate-800"
							>
								Sign in code
							</label>

							<div className="relative flex h-15 w-full items-center justify-around rounded-lg border border-slate-200 bg-white px-4 transition-colors has-focus-visible:border-indigo-500 has-focus-visible:ring-red-3 has-focus-visible:ring-indigo-500/15">
								<input
									type="text"
									name="otp"
									id="otp"
									inputMode="numeric"
									autoComplete="one-time-code"
									maxLength={6}
									value={otp}
									required
									onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
									onFocus={() => setOtpFocused(true)}
									onBlur={() => setOtpFocused(true)}
									className="absolute inset-0 opacity-0 cursor-text h-15 w-full"
								/>
								<div
									aria-hidden="true"
									className="pointer-events-none flex w-full items-center justify-around"
								>
									{[0, 1, 2, 3, 4, 5].map((index) => {
										const digit = otp[index];
										const isActive = otpFocused && index === otp.length;

										return (
											<span
												key={index}
												className={`flex size-8 items-center justify-center tabular-nums ${digit ? "text-lg font-semibold text-slate-900" : "text-2xl text-slate-300"}`}
											>
												{digit ? (
													digit
												) : isActive ? (
													<span className="h-5 w-0.5 rounded-full bg-[#4338ea] animate-pulse" />
												) : (
													"•"
												)}
											</span>
										);
									})}
								</div>
							</div>
							<p className="font-medium text-xs text-slate-500">
								The code expires 5 minutes after it was sent.
							</p>
							{error && (
								<p
									role="alert"
									className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700"
								>
									{error}
								</p>
							)}
							<button
								type="submit"
								disabled={loading || otp.length < 6}
								className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#4338ea] px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#4338ca] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/30 disabled:pointer-events-none disabled:opacity-60 cursor-pointer"
							>
								<Lock className="size-4" aria-hidden="true" />{" "}
								{loading ? "Verifying..." : "Verify and Sign In"}
							</button>
						</div>

						<div className="my-4 flex items-center gap-4">
							<div className="h-px flex-1 bg-slate-200" />
							<span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
								Didn&apos;t get it?
							</span>
							<div className="h-px flex-1 bg-slate-200" />
						</div>

						<div className="flex items-center justify-between gap-4">
							<button
								type="button"
								onClick={sendOtp}
								disabled={loading || cooldown > 0}
								className="inline-flex h-9 items-center justify-center gap-2  rounded-lg px-4 text-xs font-semibold tabular-nums border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-indigo-500/20 disabled:opacity-50"
							>
								{cooldown > 0 ? (
									`Resend code (${cooldown}s)`
								) : (
									<>
										<RefreshCcwIcon
											size={16}
											className="size-3.5"
											aria-hidden="true"
										/>{" "}
										Resend code
									</>
								)}
							</button>

							<button
								type="button"
								onClick={handleEmailEdit}
								className="text-xs font-semibold text-[#4338ea] transition-colors hover:text-[#4338ca] cursor-pointer focus-visible:outline-none focus-visible:underline"
							>
								Use a different email
							</button>
						</div>
					</form>
				)}
			</div>
		</main>
	);
}
