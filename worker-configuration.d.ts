/* eslint-disable */
// Shared runtime binding contract. Keep framework main-module imports out of this
// file so standalone API type checks do not import Astro DOM globals.
interface __BaseEnv_Env {
	SITE_URL: string;
	ARCHIVE_SYNC?: Fetcher & { changed(): Promise<{queued:boolean}>; retry():Promise<{queued:boolean;retryAfter?:number;running?:boolean;disabled?:boolean}>; status(): Promise<{enabled:boolean;pending:boolean;running:boolean;attempts:number;lastSuccess:number|null;lastError:string|null;nextAttempt?:number|null;proofs?:import('./workers/public-archive/proofs').ArchiveProofs;proofError?:boolean;checkedAt?:number|null}> };
	LOVES_BACKEND?: string;
	COMMENT_NOTIFICATIONS?: Fetcher;
	SESSION: KVNamespace;
	MEDIA: R2Bucket;
	DB: D1Database;
	COMMENTS_DB: D1Database;
	ASSETS: Fetcher;
	TURNSTILE_SITE_KEY: string;
	TURNSTILE_SECRET: string;
	ACCESS_TEAM_DOMAIN: string;
	ACCESS_AUD: string;
	ADMIN_EMAILS: string;
	ADMIN_LOCAL_JWKS: string;
	LOVE_SECRET: string;
}
declare namespace Cloudflare {
	interface Env extends __BaseEnv_Env {}
}
interface Env extends __BaseEnv_Env {}
type StringifyValues<EnvType extends Record<string, unknown>> = {
	[Binding in keyof EnvType]: EnvType[Binding] extends string ? EnvType[Binding] : string;
};
declare namespace NodeJS {
	interface ProcessEnv extends StringifyValues<Pick<Cloudflare.Env, "TURNSTILE_SITE_KEY" | "TURNSTILE_SECRET" | "ACCESS_TEAM_DOMAIN" | "ACCESS_AUD" | "ADMIN_EMAILS" | "ADMIN_LOCAL_JWKS" | "LOVE_SECRET">> {}
}
declare module "*.txt" {
	const value: string;
	export default value;
}
declare module "*.html" {
	const value: string;
	export default value;
}
declare module "*.sql" {
	const value: string;
	export default value;
}
declare module "*.bin" {
	const value: ArrayBuffer;
	export default value;
}
declare module "*.wasm" {
	const value: WebAssembly.Module;
	export default value;
}
declare module "*.wasm?module" {
	const value: WebAssembly.Module;
	export default value;
}
