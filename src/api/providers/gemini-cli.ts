import type { Anthropic } from "@anthropic-ai/sdk"
import { OAuth2Client } from "google-auth-library"
import * as fs from "fs/promises"
import * as path from "path"
import * as os from "os"
import axios from "axios"

import { type ModelInfo, type GeminiCliModelId, geminiCliDefaultModelId, geminiCliModels } from "@roo-code/types"

import type { ApiHandlerOptions } from "../../shared/api"
import { t } from "../../i18n"

import { convertAnthropicContentToGemini, convertAnthropicMessageToGemini } from "../transform/gemini-format"
import type { ApiStream } from "../transform/stream"
import { getModelParams } from "../transform/model-params"

import type { SingleCompletionHandler, ApiHandlerCreateMessageMetadata } from "../index"
import { BaseProvider } from "./base-provider"

// OAuth2 Configuration (from Cline implementation)
const OAUTH_CLIENT_ID = process.env.GEMINI_OAUTH_CLIENT_ID || "YOUR_OAUTH_CLIENT_ID"
const OAUTH_CLIENT_SECRET = process.env.GEMINI_OAUTH_CLIENT_SECRET || "YOUR_OAUTH_CLIENT_SECRET"
const OAUTH_REDIRECT_URI = process.env.GEMINI_OAUTH_REDIRECT_URI || "http://localhost:45289"

// Code Assist API Configuration
const CODE_ASSIST_ENDPOINT = "https://cloudcode-pa.googleapis.com"
const CODE_ASSIST_API_VERSION = "v1internal"

interface OAuthCredentials {
	access_token: string
	refresh_token: string
	token_type: string
	expiry_date: number
}

export class GeminiCliHandler extends BaseProvider implements SingleCompletionHandler {
	protected options: ApiHandlerOptions
	private authClient: OAuth2Client
	private projectId: string | null = null
	private credentials: OAuthCredentials | null = null

	constructor(options: ApiHandlerOptions) {
		super()
		this.options = options

		// Initialize OAuth2 client
		this.authClient = new OAuth2Client(OAUTH_CLIENT_ID, OAUTH_CLIENT_SECRET, OAUTH_REDIRECT_URI)
	}

	private async loadOAuthCredentials(): Promise<void> {
		try {
			const credPath = this.options.geminiCliOAuthPath || path.join(os.homedir(), ".gemini", "oauth_creds.json")
			const credData = await fs.readFile(credPath, "utf-8")
			this.credentials = JSON.parse(credData)

			// Set credentials on the OAuth2 client
			if (this.credentials) {
				this.authClient.setCredentials({
					access_token: this.credentials.access_token,
					refresh_token: this.credentials.refresh_token,
					expiry_date: this.credentials.expiry_date,
				})
			}
		} catch (error) {
			throw new Error(t("common:errors.geminiCli.oauthLoadFailed", { error }))
		}
	}

	private async ensureAuthenticated(): Promise<void> {
		if (!this.credentials) {
			await this.loadOAuthCredentials()
		}

		// Check if token needs refresh
		if (this.credentials && this.credentials.expiry_date < Date.now()) {
			try {
				const { credentials } = await this.authClient.refreshAccessToken()
				if (credentials.access_token) {
					this.credentials = {
						access_token: credentials.access_token!,
						refresh_token: credentials.refresh_token || this.credentials.refresh_token,
						token_type: credentials.token_type || "Bearer",
						expiry_date: credentials.expiry_date || Date.now() + 3600 * 1000,
					}
					// Optionally save refreshed credentials back to file
					const credPath =
						this.options.geminiCliOAuthPath || path.join(os.homedir(), ".gemini", "oauth_creds.json")
					await fs.writeFile(credPath, JSON.stringify(this.credentials, null, 2))
				}
			} catch (error) {
				throw new Error(t("common:errors.geminiCli.tokenRefreshFailed", { error }))
			}
		}
	}

	/**
	 * Call a Code Assist API endpoint
	 */
	private async callEndpoint(method: string, body: any, retryAuth: boolean = true): Promise<any> {
		try {
			const res = await this.authClient.request({
				url: `${CODE_ASSIST_ENDPOINT}/${CODE_ASSIST_API_VERSION}:${method}`,
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				responseType: "json",
				data: JSON.stringify(body),
			})
			return res.data
		} catch (error: any) {
			console.error(`[GeminiCLI] Error calling ${method}:`, error)
			console.error(`[GeminiCLI] Error response:`, error.response?.data)
			console.error(`[GeminiCLI] Error status:`, error.response?.status)
			console.error(`[GeminiCLI] Error message:`, error.message)

			// If we get a 401 and haven't retried yet, try refreshing auth
			if (error.response?.status === 401 && retryAuth) {
				await this.ensureAuthenticated() // This will refresh the token
				return this.callEndpoint(method, body, false) // Retry without further auth retries
			}

			throw error
		}
	}

	/**
	 * Discover or retrieve the project ID
	 */
	private async discoverProjectId(): Promise<string> {
		// If we already have a project ID, use it
		if (this.options.geminiCliProjectId) {
			this.projectId = this.options.geminiCliProjectId
			return this.projectId
		}

		// If we've already discovered it, return it
		if (this.projectId) {
			return this.projectId
		}

		// Lookup for the project id from the env variable
		// with a fallback to a default project ID (can be anything for personal OAuth)
		const initialProjectId = process.env.GOOGLE_CLOUD_PROJECT ?? "default"

		// Prepare client metadata
		const clientMetadata = {
			ideType: "IDE_UNSPECIFIED",
			platform: "PLATFORM_UNSPECIFIED",
			pluginType: "GEMINI",
			duetProject: initialProjectId,
		}

		try {
			// Call loadCodeAssist to discover the actual project ID
			const loadRequest = {
				cloudaicompanionProject: initialProjectId,
				metadata: clientMetadata,
			}

			const loadResponse = await this.callEndpoint("loadCodeAssist", loadRequest)

			// Check if we already have a project ID from the response
			if (loadResponse.cloudaicompanionProject) {
				this.projectId = loadResponse.cloudaicompanionProject
				return this.projectId as string
			}

			// If no existing project, we need to onboard
			const defaultTier = loadResponse.allowedTiers?.find((tier: any) => tier.isDefault)
			const tierId = defaultTier?.id || "free-tier"

			const onboardRequest = {
				tierId: tierId,
				cloudaicompanionProject: initialProjectId,
				metadata: clientMetadata,
			}

			let lroResponse = await this.callEndpoint("onboardUser", onboardRequest)

			// Poll until operation is complete with timeout protection
			const MAX_RETRIES = 30 // Maximum number of retries (60 seconds total)
			let retryCount = 0

			while (!lroResponse.done && retryCount < MAX_RETRIES) {
				await new Promise((resolve) => setTimeout(resolve, 2000))
				lroResponse = await this.callEndpoint("onboardUser", onboardRequest)
				retryCount++
			}

			if (!lroResponse.done) {
				throw new Error(t("common:errors.geminiCli.onboardingTimeout"))
			}

			const discoveredProjectId = lroResponse.response?.cloudaicompanionProject?.id || initialProjectId
			this.projectId = discoveredProjectId
			return this.projectId as string
		} catch (error: any) {
			console.error("Failed to discover project ID:", error.response?.data || error.message)
			throw new Error(t("common:errors.geminiCli.projectDiscoveryFailed"))
		}
	}

	/**
	 * Parse Server-Sent Events from a stream
	 */
	private async *parseSSEStream(stream: NodeJS.ReadableStream): AsyncGenerator<any> {
		let buffer = ""

		for await (const chunk of stream) {
			buffer += chunk.toString()
			const lines = buffer.split("\n")
			buffer = lines.pop() || ""

			for (const line of lines) {
				if (line.startsWith("data: ")) {
					const data = line.slice(6)
					if (data === "[DONE]") {
						return
					}
					try {
						const parsed = JSON.parse(data)
						yield parsed
					} catch (e) {
						console.warn("Failed to parse SSE data:", data)
					}
				}
			}
		}
	}

	async *createMessage(
		systemInstruction: string,
		messages: Anthropic.Messages.MessageParam[],
		metadata?: ApiHandlerCreateMessageMetadata,
	): ApiStream {
		await this.ensureAuthenticated()
		const projectId = await this.discoverProjectId()

		// Convert messages to the format expected by Code Assist API
		const conversationHistory = messages.map((msg) => ({
			role: msg.role === "user" ? "USER" : "ASSISTANT",
			parts: [
				{
					text: typeof msg.content === "string" ? msg.content : JSON.stringify(msg.content),
				},
			],
		}))

		// Prepare the request
		const request = {
			cloudaicompanionProject: projectId,
			conversationHistory: conversationHistory,
			systemInstruction: systemInstruction,
			metadata: {
				ideType: "IDE_UNSPECIFIED",
				platform: "PLATFORM_UNSPECIFIED",
				pluginType: "GEMINI",
				duetProject: projectId,
			},
		}

		try {
			const response = await this.callEndpoint("generateContent", request)

			// Handle streaming response
			if (response.stream) {
				for await (const chunk of this.parseSSEStream(response.stream)) {
					if (chunk.candidates && chunk.candidates[0]?.content?.parts) {
						const text = chunk.candidates[0].content.parts[0]?.text || ""
						if (text) {
							yield {
								type: "text",
								text: text,
							}
						}
					}
				}
			} else {
				// Handle non-streaming response
				if (response.candidates && response.candidates[0]?.content?.parts) {
					const text = response.candidates[0].content.parts[0]?.text || ""
					if (text) {
						yield {
							type: "text",
							text: text,
						}
					}
				}
			}
		} catch (error: any) {
			console.error("[GeminiCLI] Error in createMessage:", error)
			throw new Error(`Gemini CLI API error: ${error.message}`)
		}
	}

	override getModel() {
		const modelId = this.options.apiModelId
		// Handle :thinking suffix before checking if model exists
		const baseModelId = modelId?.endsWith(":thinking") ? modelId.replace(":thinking", "") : modelId
		let id =
			baseModelId && baseModelId in geminiCliModels ? (baseModelId as GeminiCliModelId) : geminiCliDefaultModelId
		const info: ModelInfo = geminiCliModels[id]

		// Return the cleaned model ID
		return { id, info }
	}

	async completePrompt(prompt: string): Promise<string> {
		await this.ensureAuthenticated()
		const projectId = await this.discoverProjectId()

		const request = {
			cloudaicompanionProject: projectId,
			conversationHistory: [
				{
					role: "USER",
					parts: [{ text: prompt }],
				},
			],
			metadata: {
				ideType: "IDE_UNSPECIFIED",
				platform: "PLATFORM_UNSPECIFIED",
				pluginType: "GEMINI",
				duetProject: projectId,
			},
		}

		try {
			const response = await this.callEndpoint("generateContent", request)
			return response.candidates?.[0]?.content?.parts?.[0]?.text || ""
		} catch (error: any) {
			console.error("[GeminiCLI] Error in completePrompt:", error)
			throw new Error(`Gemini CLI API error: ${error.message}`)
		}
	}

	override async countTokens(content: Array<Anthropic.Messages.ContentBlockParam>): Promise<number> {
		// For now, return a rough estimate based on character count
		// In a real implementation, you'd call the token counting API
		const text = content
			.map((block) => {
				if (typeof block === "string") return block
				if ("text" in block) return block.text
				return ""
			})
			.join("")
		return Math.ceil(text.length / 4) // Rough estimate: 4 characters per token
	}
}
