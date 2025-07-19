import { PostHog } from "posthog-node"
import * as vscode from "vscode"

import { TelemetryEventName, type TelemetryEvent } from "@roo-code/types"

import { BaseTelemetryClient } from "./BaseTelemetryClient"

/**
 * Get babycode.ai API URL based on environment
 */
function getBabyCodeApiUrl(): string {
	const env = process.env.BABYCODE_ENV || process.env.NODE_ENV || "production"
	
	switch (env) {
		case "development":
			return "http://localhost:3000/api"
		case "staging":
			return "https://staging.babycode.ai/api"
		case "production":
		default:
			return "https://babycode.ai/api"
	}
}

/**
 * PostHogTelemetryClient handles telemetry event tracking for the Roo Code extension.
 * Uses PostHog analytics to track user interactions and system events.
 * Respects user privacy settings and VSCode's global telemetry configuration.
 */
export class PostHogTelemetryClient extends BaseTelemetryClient {
	private client: PostHog
	private distinctId: string = vscode.env.machineId
	// Git repository properties that should be filtered out
	private readonly gitPropertyNames = ["repositoryUrl", "repositoryName", "defaultBranch"]

	constructor(debug = false) {
		super(
			{
				type: "exclude",
				events: [
					TelemetryEventName.TASK_MESSAGE,
					// TelemetryEventName.LLM_COMPLETION // babycode_change
				],
			},
			debug,
		)

		this.client = new PostHog(process.env.babyCODE_POSTHOG_API_KEY || "", { host: "https://us.i.posthog.com" })
	}

	/**
	 * Filter out git repository properties for PostHog telemetry
	 * @param propertyName The property name to check
	 * @returns Whether the property should be included in telemetry events
	 */
	protected override isPropertyCapturable(propertyName: string): boolean {
		// Filter out git repository properties
		if (this.gitPropertyNames.includes(propertyName)) {
			return false
		}
		return true
	}

	public override async capture(event: TelemetryEvent): Promise<void> {
		if (!this.isTelemetryEnabled() || !this.isEventCapturable(event.event)) {
			if (this.debug) {
				console.info(`[PostHogTelemetryClient#capture] Skipping event: ${event.event}`)
			}

			return
		}

		if (this.debug) {
			console.info(`[PostHogTelemetryClient#capture] ${event.event}`)
		}

		this.client.capture({
			distinctId: this.distinctId,
			event: event.event,
			properties: await this.getEventProperties(event),
		})
	}

	/**
	 * Updates the telemetry state based on user preferences and VSCode settings.
	 * Only enables telemetry if both VSCode global telemetry is enabled and
	 * user has opted in.
	 * @param didUserOptIn Whether the user has explicitly opted into telemetry
	 */
	public override updateTelemetryState(didUserOptIn: boolean): void {
		this.telemetryEnabled = false

		// First check global telemetry level - telemetry should only be enabled when level is "all".
		const telemetryLevel = vscode.workspace.getConfiguration("telemetry").get<string>("telemetryLevel", "all")
		const globalTelemetryEnabled = telemetryLevel === "all"

		// We only enable telemetry if global vscode telemetry is enabled.
		if (globalTelemetryEnabled) {
			this.telemetryEnabled = didUserOptIn
		}

		// Update PostHog client state based on telemetry preference.
		if (this.telemetryEnabled) {
			this.client.optIn()
		} else {
			this.client.optOut()
		}
	}

	public override async shutdown(): Promise<void> {
		await this.client.shutdown()
	}

	// babycode_change start
	public override captureException(error: Error, properties?: Record<string | number, unknown>): void {
		if (this.isTelemetryEnabled()) {
			this.client.captureException(error, this.distinctId, properties)
		}
	}

	private counter = 0
	private babycodeToken = ""

	public override async updateIdentity(babycodeToken: string) {
		if (babycodeToken === this.babycodeToken) {
			console.debug("babyTEL: Identity up-to-date")
			return
		}
		if (!babycodeToken) {
			console.debug("babyTEL: Updating identity to machine ID")
			this.distinctId = vscode.env.machineId
			this.babycodeToken = ""
			return
		}
		const id = ++this.counter
		try {
			const response = await fetch(`${getBabyCodeApiUrl()}/profile`, {
				headers: {
					Authorization: `Bearer ${babycodeToken}`,
					"Content-Type": "application/json",
				},
			})
			const data = await response.json()
			if (!data?.user?.email) {
				throw new Error("Invalid response")
			}
			if (id === this.counter) {
				this.distinctId = data.user.email
				this.babycodeToken = babycodeToken
				console.debug("babyTEL: Identity updated to:", this.distinctId)
			} else {
				console.debug("babyTEL: Identity update ignored, newer request in progress")
			}
		} catch (error) {
			console.error("babyTEL: Failed to update identity", error)
			if (id === this.counter) {
				this.distinctId = vscode.env.machineId
				this.babycodeToken = ""
			}
		}
	}
	// babycode_change end
}
