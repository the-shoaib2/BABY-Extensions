import { Package } from "../../shared/package"

export const DEFAULT_HEADERS = {
	"HTTP-Referer": "https://babycode.ai",
	"X-Title": "baby Code",
	"X-babyCode-Version": Package.version,
	"User-Agent": `baby-Code/${Package.version}`,
}
