/**
 * Centralized configuration for babycode.ai URLs and endpoints
 * Supports environment-based configuration for development, staging, and production
 */

export interface BabyCodeConfig {
	/** Base URL for the babycode.ai service */
	baseUrl: string
	/** API base URL */
	apiUrl: string
	/** Documentation base URL */
	docsUrl: string
	/** Support URL */
	supportUrl: string
	/** Profile URL */
	profileUrl: string
	/** Discord URL */
	discordUrl: string
	/** Privacy URL */
	privacyUrl: string
	/** Buy credits URL */
	buyCreditsUrl: string
}

/**
 * Get the babycode.ai configuration based on environment
 * Supports NODE_ENV and custom BABYCODE_ENV environment variables
 */
export function getBabyCodeConfig(): BabyCodeConfig {
	const env = process.env.BABYCODE_ENV || process.env.NODE_ENV || "production"
	
	switch (env) {
		case "development":
			return {
				baseUrl: "http://localhost:3000",
				apiUrl: "http://localhost:3000/api",
				docsUrl: "http://localhost:3000/docs",
				supportUrl: "http://localhost:3000/support",
				profileUrl: "http://localhost:3000/profile",
				discordUrl: "http://localhost:3000/discord",
				privacyUrl: "http://localhost:3000/privacy",
				buyCreditsUrl: "http://localhost:3000/profile",
			}
		case "staging":
			return {
				baseUrl: "https://staging.babycode.ai",
				apiUrl: "https://staging.babycode.ai/api",
				docsUrl: "https://staging.babycode.ai/docs",
				supportUrl: "https://staging.babycode.ai/support",
				profileUrl: "https://staging.babycode.ai/profile",
				discordUrl: "https://staging.babycode.ai/discord",
				privacyUrl: "https://staging.babycode.ai/privacy",
				buyCreditsUrl: "https://staging.babycode.ai/profile",
			}
		case "production":
		default:
			return {
				baseUrl: "https://babycode.ai",
				apiUrl: "https://babycode.ai/api",
				docsUrl: "https://babycode.ai/docs",
				supportUrl: "https://babycode.ai/support",
				profileUrl: "https://babycode.ai/profile",
				discordUrl: "https://babycode.ai/discord",
				privacyUrl: "https://babycode.ai/privacy",
				buyCreditsUrl: "https://babycode.ai/profile",
			}
	}
}

/**
 * Get the base URL for babycode.ai API
 * @deprecated Use getBabyCodeConfig().apiUrl instead
 */
export function getBabyCodeApiUrl(): string {
	return getBabyCodeConfig().apiUrl
}

/**
 * Get the base URL for babycode.ai
 * @deprecated Use getBabyCodeConfig().baseUrl instead
 */
export function getBabyCodeBaseUrl(): string {
	return getBabyCodeConfig().baseUrl
}

/**
 * Get a specific endpoint URL
 */
export function getBabyCodeEndpoint(endpoint: string): string {
	const config = getBabyCodeConfig()
	return `${config.apiUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`
}

/**
 * Get the profile API endpoint
 */
export function getBabyCodeProfileUrl(): string {
	return getBabyCodeEndpoint('/profile')
}

/**
 * Get the balance API endpoint
 */
export function getBabyCodeBalanceUrl(): string {
	return getBabyCodeEndpoint('/profile/balance')
} 