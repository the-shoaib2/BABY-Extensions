#!/usr/bin/env node

import fs from 'fs/promises'
import path from 'path'
import readline from 'readline'

const rl = readline.createInterface({
	input: process.stdin,
	output: process.stdout
})

function question(prompt) {
	return new Promise((resolve) => {
		rl.question(prompt, resolve)
	})
}

function generateNameVariants(name) {
	return {
		newName: name,
		newNameLower: name.toLowerCase(),
		newNameUpper: name.toUpperCase(),
		newNameCamel: name.charAt(0).toLowerCase() + name.slice(1),
		newNameKebab: name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase(),
		newNameSnake: name.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase(),
		newNameDot: name.replace(/([a-z])([A-Z])/g, '$1.$2').toLowerCase(),
		newNameSlug: name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase().replace(/[^a-z0-9-]/g, ''),
		newDisplayName: name.replace(/([a-z])([A-Z])/g, '$1 $2'),
		newDescription: `Open Source AI coding assistant for planning, building, and fixing code.`,
		newPublisher: name.toLowerCase().replace(/[^a-z0-9]/g, ''),
		newHomepage: `https://${name.toLowerCase().replace(/[^a-z0-9]/g, '')}.dev`,
		newRepository: `https://github.com/${name.replace(/([a-z])([A-Z])/g, '$1-$2')}-Org/${name.toLowerCase().replace(/[^a-z0-9]/g, '')}`
	}
}

function generateReplacements(nameVariants) {
	const { newName, newNameLower, newNameUpper, newNameCamel, newNameKebab, newNameSnake, newNameDot, newNameSlug } = nameVariants
	
	return {
		"baby": newNameLower,
		"baby": newName,
		"baby": newNameUpper,
		"babycode": newNameLower,
		"babyCode": newName,
		"babyCODE": newNameUpper,
		"babycode.ai": newNameLower + ".dev",
		"babycode.ai/": newNameLower + ".dev/",
		"baby-Org": newName + "-Org",
		"baby_Org": newName + "_Org",
		"baby_code": newNameLower,
		"baby-code": newNameKebab,
		"baby.code": newNameDot,
		"babyCode": newNameCamel,
		"babyCode": newName,
		"baby_CODE": newNameUpper,
		"baby-CODE": newNameUpper.replace(/[A-Z]/g, (match, index) => index === 0 ? match : '-' + match),
		"baby.CODE": newNameUpper.replace(/[A-Z]/g, (match, index) => index === 0 ? match : '.' + match)
	}
}

function generateFileRenames(nameVariants) {
	const { newName, newNameLower, newNameKebab, newNameSnake } = nameVariants
	
	return {
		"babycode": newNameLower,
		"baby-code": newNameKebab,
		"baby_code": newNameSnake,
		"babyCode": newName,
		"babyCODE": newNameUpper
	}
}

function generateSpecialHandling(nameVariants) {
	const { newName, newNameLower, newNameKebab } = nameVariants
	
	return {
		"packageNames": {
			"baby-code": newNameKebab,
			"@babycode/": "@" + newNameLower + "/",
			"@baby-code/": "@" + newNameKebab + "/",
			"@roo-code/": "@" + newNameKebab + "/"
		},
		"commandPrefixes": {
			"baby-code": newNameKebab,
			"babycode": newNameLower
		},
		"viewIds": {
			"baby-code": newNameKebab,
			"babycode": newNameLower
		},
		"extensionIds": {
			"babycode.baby-Code": newNameLower + "." + newName + "-" + newName,
			"babycode.baby-code": newNameLower + "." + newNameKebab
		}
	}
}

async function main() {
	console.log('🎯 baby Code Project Rename Configuration')
	console.log('==========================================\n')
	
	// Get the new project name
	const newName = await question('Enter your new project name (e.g., CodeAI, DevAssistant, etc.): ')
	
	if (!newName || newName.trim() === '') {
		console.log('❌ Project name cannot be empty')
		rl.close()
		return
	}
	
	const cleanName = newName.trim()
	
	// Generate all name variants
	const nameVariants = generateNameVariants(cleanName)
	
	console.log('\n📋 Generated name variants:')
	console.log(`   • Display Name: ${nameVariants.newDisplayName}`)
	console.log(`   • Package Name: ${nameVariants.newNameLower}`)
	console.log(`   • Publisher: ${nameVariants.newPublisher}`)
	console.log(`   • Homepage: ${nameVariants.newHomepage}`)
	console.log(`   • Repository: ${nameVariants.newRepository}`)
	
	// Ask for confirmation
	const confirm = await question('\nDoes this look correct? (y/N): ')
	
	if (confirm.toLowerCase() !== 'y' && confirm.toLowerCase() !== 'yes') {
		console.log('❌ Configuration cancelled')
		rl.close()
		return
	}
	
	// Generate the full configuration
	const config = {
		renameSettings: nameVariants,
		filePatterns: {
			include: [
				"**/*.ts",
				"**/*.tsx",
				"**/*.js",
				"**/*.jsx",
				"**/*.json",
				"**/*.md",
				"**/*.yml",
				"**/*.yaml",
				"**/*.html",
				"**/*.css",
				"**/*.scss",
				"**/*.sh",
				"**/*.mjs",
				"**/*.cjs"
			],
			exclude: [
				"node_modules/**",
				"dist/**",
				"build/**",
				"out/**",
				".git/**",
				"coverage/**",
				".turbo/**",
				"**/*.min.js",
				"**/*.min.css",
				"pnpm-lock.yaml",
				"yarn.lock",
				"package-lock.json"
			]
		},
		replacements: generateReplacements(nameVariants),
		fileRenames: generateFileRenames(nameVariants),
		specialHandling: generateSpecialHandling(nameVariants)
	}
	
	// Update keywords
	config.renameSettings.newKeywords = [
		"cline",
		"claude",
		"dev",
		"mcp",
		"openrouter",
		"coding",
		"agent",
		"autonomous",
		"chatgpt",
		"sonnet",
		"ai",
		"llama",
		nameVariants.newDisplayName,
		nameVariants.newNameLower,
		"roocode"
	]
	
	// Write the configuration file
	try {
		await fs.writeFile('rename-config.json', JSON.stringify(config, null, '\t'))
		console.log('\n✅ Configuration saved to rename-config.json')
		
		console.log('\n📋 Next steps:')
		console.log('   1. Review the configuration: cat rename-config.json')
		console.log('   2. Create a backup: node scripts/backup-before-rename.js')
		console.log('   3. Run the rename: node scripts/rename-project.js')
		
	} catch (error) {
		console.error('❌ Failed to save configuration:', error.message)
	}
	
	rl.close()
}

main().catch(error => {
	console.error('💥 Configuration failed:', error.message)
	rl.close()
	process.exit(1)
}) 