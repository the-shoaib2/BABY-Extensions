import { useEffect, useState } from "react"
import { ProfileDataResponsePayload } from "@roo/WebviewMessage"
import { vscode } from "@/utils/vscode"

export function usebabyIdentity(babycodeToken: string, machineId: string) {
	const [babyIdentity, setbabyIdentity] = useState("")
	useEffect(() => {
		const handleMessage = (event: MessageEvent) => {
			if (event.data.type === "profileDataResponse") {
				const payload = event.data.payload as ProfileDataResponsePayload | undefined
				const success = payload?.success || false
				const tokenFromMessage = payload?.data?.babycodeToken || ""
				const email = payload?.data?.user?.email || ""
				if (!success) {
					console.error("babyTEL: Failed to identify baby user, message doesn't indicate success:", payload)
				} else if (tokenFromMessage !== babycodeToken) {
					console.error("babyTEL: Failed to identify baby user, token mismatch:", payload)
				} else if (!email) {
					console.error("babyTEL: Failed to identify baby user, email missing:", payload)
				} else {
					console.debug("babyTEL: baby user identified:", email)
					setbabyIdentity(email)
					window.removeEventListener("message", handleMessage)
				}
			}
		}

		if (babycodeToken) {
			console.debug("babyTEL: fetching profile...")
			window.addEventListener("message", handleMessage)
			vscode.postMessage({
				type: "fetchProfileDataRequest",
			})
		} else {
			console.debug("babyTEL: no baby user")
			setbabyIdentity("")
		}

		return () => {
			window.removeEventListener("message", handleMessage)
		}
	}, [babycodeToken])
	return babyIdentity || machineId
}
