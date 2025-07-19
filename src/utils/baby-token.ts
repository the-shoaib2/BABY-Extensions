import { getBabyCodeConfig } from "../shared/baby/config"

export function getbabyBaseUriFromToken(babycodeToken: string) {
	try {
		const payload_string = babycodeToken.split(".")[1]
		const payload = JSON.parse(Buffer.from(payload_string, "base64").toString())
		//note: this is UNTRUSTED, so we need to make sure we're OK with this being manipulated by an attacker; e.g. we should not read uri's from the JWT directly.
		if (payload.env === "development") return getBabyCodeConfig().baseUrl
	} catch (_error) {
		console.warn("Failed to get base URL from baby Code token")
	}
	return getBabyCodeConfig().baseUrl
}
