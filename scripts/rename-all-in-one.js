#!/usr/bin/env node

import fs from 'fs/promises'
import path from 'path'
import { spawnSync } from 'child_process'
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

function log(message, type = 'info') {
	const colors = {
		info: '\x1b[34m',    // Blue
		success: '\x1b[32m', // Green
		warning: '\x1b[33m', // Yellow
		error: '\x1b[31m',   // Red
		reset: '\x1b[0m'     // Reset
	}
	console.log(`${colors[type]}${message}${colors.reset}`)
}

async function checkDependencies() {
	const requiredDeps = ['glob', 'chalk']
	const missingDeps = []
	
	for (const dep of requiredDeps) {
		try {
			await import(dep)
		} catch (error) {
			missingDeps.push(dep)
		}
	}
	
	return missingDeps
}

async function installDependencies(deps) {
	log('📦 Installing required dependencies...', 'info')
	
	// Try different package managers in order of preference
	const packageManagers = [
		{ name: 'pnpm', command: 'pnpm', args: ['add', '-D'] },
		{ name: 'yarn', command: 'yarn', args: ['add', '--dev'] },
		{ name: 'npm', command: 'npm', args: ['install', '--save-dev'] }
	]
	
	for (const pm of packageManagers) {
		log(`🔍 Trying ${pm.name}...`, 'info')
		
		const result = spawnSync(pm.command, [...pm.args, ...deps], {
			stdio: 'pipe',
			shell: true
		})
		
		if (result.status === 0) {
			log(`✅ Dependencies installed successfully using ${pm.name}`, 'success')
			return true
		} else {
			log(`⚠️  ${pm.name} not available or failed`, 'warning')
		}
	}
	
	log('❌ Failed to install dependencies with any package manager', 'error')
	log('💡 Please install dependencies manually:', 'info')
	log(`   npm install --save-dev ${deps.join(' ')}`, 'info')
	log(`   or yarn add --dev ${deps.join(' ')}`, 'info')
	log(`   or pnpm add -D ${deps.join(' ')}`, 'info')
	
	return false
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

function generateConfig(nameVariants) {
	const { newName, newNameLower, newNameUpper, newNameCamel, newNameKebab, newNameSnake, newNameDot } = nameVariants
	
	return {
		renameSettings: {
			...nameVariants,
			newKeywords: [
				"cline", "claude", "dev", "mcp", "openrouter", "coding", "agent", "autonomous",
				"chatgpt", "sonnet", "ai", "llama", nameVariants.newDisplayName, newNameLower, "roocode"
			]
		},
		filePatterns: {
			include: [
				"**/*.ts", "**/*.tsx", "**/*.js", "**/*.jsx", "**/*.json", "**/*.md",
				"**/*.yml", "**/*.yaml", "**/*.html", "**/*.css", "**/*.scss",
				"**/*.sh", "**/*.mjs", "**/*.cjs"
			],
			exclude: [
				"node_modules/**", "dist/**", "build/**", "out/**", ".git/**",
				"coverage/**", ".turbo/**", "**/*.min.js", "**/*.min.css",
				"pnpm-lock.yaml", "yarn.lock", "package-lock.json"
			]
		},
		replacements: {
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
			"baby_CODE": newNameUpper,
			"baby-CODE": newNameUpper.replace(/[A-Z]/g, (match, index) => index === 0 ? match : '-' + match),
			"baby.CODE": newNameUpper.replace(/[A-Z]/g, (match, index) => index === 0 ? match : '.' + match)
		},
		fileRenames: {
			"babycode": newNameLower,
			"baby-code": newNameKebab,
			"baby_code": newNameSnake,
			"babyCode": newName,
			"babyCODE": newNameUpper
		},
		specialHandling: {
			packageNames: {
				"baby-code": newNameKebab,
				"@babycode/": "@" + newNameLower + "/",
				"@baby-code/": "@" + newNameKebab + "/",
				"@roo-code/": "@" + newNameKebab + "/"
			},
			commandPrefixes: {
				"baby-code": newNameKebab,
				"babycode": newNameLower
			},
			viewIds: {
				"baby-code": newNameKebab,
				"babycode": newNameLower
			},
			extensionIds: {
				"babycode.baby-Code": newNameLower + "." + newName + "-" + newName,
				"babycode.baby-code": newNameLower + "." + newNameKebab
			}
		}
	}
}

async function createBackup() {
	const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
	const backupDir = `backup-before-rename-${timestamp}`
	
	log(`📦 Creating backup: ${backupDir}`, 'info')
	
	try {
		await fs.mkdir(backupDir, { recursive: true })
		
		// Use rsync if available, otherwise use cp
		const rsyncResult = spawnSync('rsync', [
			'-av',
			'--exclude', backupDir,
			'--exclude', 'node_modules',
			'--exclude', 'dist',
			'--exclude', 'build',
			'--exclude', 'out',
			'--exclude', '.git',
			'--exclude', '.turbo',
			'--exclude', 'coverage',
			'--exclude', 'backup-*',
			'--exclude', '*.log',
			'./',
			`${backupDir}/`
		], { stdio: 'pipe' })
		
		if (rsyncResult.status === 0) {
			log('✅ Backup created using rsync', 'success')
		} else {
			log('⚠️  rsync not available, using cp...', 'warning')
			
			const cpResult = spawnSync('cp', ['-r', './', backupDir], { 
				stdio: 'pipe',
				shell: true 
			})
			
			if (cpResult.status === 0) {
				log('✅ Backup created using cp', 'success')
			} else {
				log('❌ Failed to create backup', 'error')
				return false
			}
		}
		
		// Create restore script
		const restoreScript = `#!/bin/bash
echo "🔄 Restoring from backup: ${backupDir}"
echo "⚠️  This will overwrite current files!"

read -p "Are you sure you want to restore? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "📦 Restoring files..."
    rm -rf ./*
    cp -r ${backupDir}/* ./
    echo "✅ Restore completed"
else
    echo "❌ Restore cancelled"
fi
`
		
		await fs.writeFile('restore-backup.sh', restoreScript)
		await fs.chmod('restore-backup.sh', 0o755)
		
		log('✅ Restore script created: restore-backup.sh', 'success')
		return true
		
	} catch (error) {
		log(`❌ Backup failed: ${error.message}`, 'error')
		return false
	}
}

async function runRenameScript() {
	log('🔄 Running rename script...', 'info')
	
	const result = spawnSync('node', ['scripts/rename-project.js'], {
		stdio: 'inherit',
		shell: true
	})
	
	return result.status === 0
}

async function main() {
	log('🚀 baby Code Project Rename - All-in-One Script', 'info')
	log('================================================\n', 'info')
	
	// Step 1: Get new project name
	const newName = await question('Enter your new project name (e.g., CodeAI, DevAssistant, etc.): ')
	
	if (!newName || newName.trim() === '') {
		log('❌ Project name cannot be empty', 'error')
		rl.close()
		return
	}
	
	const cleanName = newName.trim()
	
	// Step 2: Generate configuration
	log('\n📋 Generating configuration...', 'info')
	const nameVariants = generateNameVariants(cleanName)
	const config = generateConfig(nameVariants)
	
	log('📋 Generated name variants:', 'info')
	log(`   • Display Name: ${nameVariants.newDisplayName}`, 'info')
	log(`   • Package Name: ${nameVariants.newNameLower}`, 'info')
	log(`   • Publisher: ${nameVariants.newPublisher}`, 'info')
	log(`   • Homepage: ${nameVariants.newHomepage}`, 'info')
	log(`   • Repository: ${nameVariants.newRepository}`, 'info')
	
	// Step 3: Confirm
	const confirm = await question('\nDoes this look correct? (y/N): ')
	
	if (confirm.toLowerCase() !== 'y' && confirm.toLowerCase() !== 'yes') {
		log('❌ Rename cancelled', 'error')
		rl.close()
		return
	}
	
	// Step 4: Check dependencies
	log('\n🔧 Checking dependencies...', 'info')
	const missingDeps = await checkDependencies()
	
	if (missingDeps.length > 0) {
		log(`📦 Missing dependencies: ${missingDeps.join(', ')}`, 'warning')
		const installSuccess = await installDependencies(missingDeps)
		if (!installSuccess) {
			log('❌ Failed to install dependencies', 'error')
			rl.close()
			return
		}
	} else {
		log('✅ All dependencies are already installed', 'success')
	}
	
	// Step 5: Create backup
	log('\n📦 Creating backup...', 'info')
	const backupSuccess = await createBackup()
	if (!backupSuccess) {
		log('❌ Failed to create backup', 'error')
		rl.close()
		return
	}
	
	// Step 6: Save configuration
	log('\n💾 Saving configuration...', 'info')
	try {
		await fs.writeFile('rename-config.json', JSON.stringify(config, null, '\t'))
		log('✅ Configuration saved to rename-config.json', 'success')
	} catch (error) {
		log(`❌ Failed to save configuration: ${error.message}`, 'error')
		rl.close()
		return
	}
	
	// Step 7: Run rename script
	log('\n🔄 Starting rename process...', 'info')
	const renameSuccess = await runRenameScript()
	
	if (renameSuccess) {
		log('\n🎉 Project rename completed successfully!', 'success')
		log('\n📋 Summary:', 'info')
		log('   • Configuration generated and saved', 'info')
		log('   • Backup created', 'info')
		log('   • All files processed and renamed', 'info')
		
		log('\n⚠️  Important next steps:', 'warning')
		log('   1. Review all changes manually', 'warning')
		log('   2. Test the build process: pnpm build', 'warning')
		log('   3. Check for any missed references', 'warning')
		log('   4. Update documentation and README files', 'warning')
		log('   5. Commit changes to version control', 'warning')
		
		log('\n🔄 If something goes wrong, restore from backup:', 'info')
		log('   ./restore-backup.sh', 'info')
	} else {
		log('\n❌ Rename process failed', 'error')
		log('🔄 You can restore from backup using:', 'info')
		log('   ./restore-backup.sh', 'info')
	}
	
	rl.close()
}

main().catch(error => {
	log(`💥 Fatal error: ${error.message}`, 'error')
	rl.close()
	process.exit(1)
}) 