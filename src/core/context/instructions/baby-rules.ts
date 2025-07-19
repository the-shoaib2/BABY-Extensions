import { fileExistsAtPath, isDirectory } from "../../../utils/fs"
import * as path from "path"
import fs from "fs/promises"

/**
 * Converts .babycode/rules file to directory and places old .babycode/rules file inside directory, renaming it
 * Doesn't do anything if .babycode/rules dir already exists or doesn't exist
 * Returns whether there are any uncaught errors
 */
export async function ensureLocalbabyrulesDirExists(
	babyrulePath: string,
	defaultRuleFilename: string,
): Promise<boolean> {
	try {
		const exists = await fileExistsAtPath(babyrulePath)

		if (exists && !(await isDirectory(babyrulePath))) {
			// logic to convert file into directory, and rename the rules file to {defaultRuleFilename}
			const content = await fs.readFile(babyrulePath, "utf8")
			const tempPath = babyrulePath + ".bak"
			await fs.rename(babyrulePath, tempPath) // create backup
			try {
				await fs.mkdir(babyrulePath, { recursive: true })
				await fs.writeFile(path.join(babyrulePath, defaultRuleFilename), content, "utf8")
				await fs.unlink(tempPath).catch(() => {}) // delete backup

				return false // conversion successful with no errors
			} catch (conversionError) {
				// attempt to restore backup on conversion failure
				try {
					await fs.rm(babyrulePath, { recursive: true, force: true }).catch(() => {})
					await fs.rename(tempPath, babyrulePath) // restore backup
				} catch (restoreError) {}
				return true // in either case here we consider this an error
			}
		}
		// exists and is a dir or doesn't exist, either of these cases we dont need to handle here
		return false
	} catch (error) {
		return true
	}
}
