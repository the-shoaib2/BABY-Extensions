#!/usr/bin/env node

import fs from 'fs/promises'
import path from 'path'
import { glob } from 'glob'
import chalk from 'chalk'

// Load configuration
const configPath = path.join(process.cwd(), 'rename-config.json')
let config

try {
	const configContent = await fs.readFile(configPath, 'utf8')
	config = JSON.parse(configContent)
} catch (error) {
	console.error(chalk.red('❌ Error loading rename-config.json:'), error.message)
	process.exit(1)
}

const { renameSettings, filePatterns, replacements, fileRenames, specialHandling } = config

// Utility functions
function log(message, type = 'info') {
	const colors = {
		info: chalk.blue,
		success: chalk.green,
		warning: chalk.yellow,
		error: chalk.red
	}
	console.log(colors[type](message))
}

function shouldExcludeFile(filePath) {
	return filePatterns.exclude.some(pattern => {
		const regex = new RegExp(pattern.replace(/\*\*/g, '.*').replace(/\*/g, '[^/]*'))
		return regex.test(filePath)
	})
}

function shouldIncludeFile(filePath) {
	return filePatterns.include.some(pattern => {
		const regex = new RegExp(pattern.replace(/\*\*/g, '.*').replace(/\*/g, '[^/]*'))
		return regex.test(filePath)
	})
}

async function findFiles() {
	log('🔍 Finding files to process...')
	
	const allFiles = await glob('**/*', { 
		ignore: filePatterns.exclude,
		nodir: true 
	})
	
	const filesToProcess = allFiles.filter(file => shouldIncludeFile(file))
	
	log(`📁 Found ${filesToProcess.length} files to process`, 'success')
	return filesToProcess
}

function performReplacements(content, filePath) {
	let newContent = content
	let changes = 0
	
	// Perform basic text replacements
	for (const [oldText, newText] of Object.entries(replacements)) {
		const regex = new RegExp(oldText, 'gi')
		const matches = content.match(regex)
		if (matches) {
			newContent = newContent.replace(regex, newText)
			changes += matches.length
		}
	}
	
	// Special handling for JSON files
	if (filePath.endsWith('.json')) {
		// Handle package names
		for (const [oldPackage, newPackage] of Object.entries(specialHandling.packageNames)) {
			const regex = new RegExp(`"${oldPackage.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g')
			const matches = newContent.match(regex)
			if (matches) {
				newContent = newContent.replace(regex, `"${newPackage}"`)
				changes += matches.length
			}
		}
		
		// Handle command prefixes
		for (const [oldPrefix, newPrefix] of Object.entries(specialHandling.commandPrefixes)) {
			const regex = new RegExp(`"${oldPrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\.`, 'g')
			const matches = newContent.match(regex)
			if (matches) {
				newContent = newContent.replace(regex, `"${newPrefix}.`)
				changes += matches.length
			}
		}
		
		// Handle view IDs
		for (const [oldView, newView] of Object.entries(specialHandling.viewIds)) {
			const regex = new RegExp(`"${oldView.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\.`, 'g')
			const matches = newContent.match(regex)
			if (matches) {
				newContent = newContent.replace(regex, `"${newView}.`)
				changes += matches.length
			}
		}
		
		// Handle extension IDs
		for (const [oldExt, newExt] of Object.entries(specialHandling.extensionIds)) {
			const regex = new RegExp(`"${oldExt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g')
			const matches = newContent.match(regex)
			if (matches) {
				newContent = newContent.replace(regex, `"${newExt}"`)
				changes += matches.length
			}
		}
	}
	
	// Special handling for package.json files
	if (path.basename(filePath) === 'package.json') {
		try {
			const pkg = JSON.parse(newContent)
			
			// Update package name
			if (pkg.name && pkg.name.includes('baby')) {
				pkg.name = pkg.name.replace(/baby/gi, 'codeai')
				changes++
			}
			
			// Update display name
			if (pkg.displayName) {
				pkg.displayName = pkg.displayName.replace(/baby/gi, 'CodeAI')
				changes++
			}
			
			// Update description
			if (pkg.description) {
				pkg.description = pkg.description.replace(/baby/gi, 'CodeAI')
				changes++
			}
			
			// Update publisher
			if (pkg.publisher && pkg.publisher.includes('babycode')) {
				pkg.publisher = pkg.publisher.replace(/babycode/gi, 'codeai')
				changes++
			}
			
			// Update repository
			if (pkg.repository && pkg.repository.url) {
				pkg.repository.url = pkg.repository.url.replace(/baby/gi, 'CodeAI')
				changes++
			}
			
			// Update homepage
			if (pkg.homepage) {
				pkg.homepage = pkg.homepage.replace(/baby/gi, 'CodeAI')
				changes++
			}
			
			// Update keywords
			if (pkg.keywords) {
				pkg.keywords = pkg.keywords.map(keyword => 
					keyword.replace(/baby/gi, 'CodeAI')
				)
				changes++
			}
			
			newContent = JSON.stringify(pkg, null, '\t')
		} catch (error) {
			log(`⚠️  Warning: Could not parse JSON in ${filePath}`, 'warning')
		}
	}
	
	return { newContent, changes }
}

async function renameFiles() {
	log('🔄 Finding files to rename...')
	
	const allFiles = await glob('**/*', { 
		ignore: filePatterns.exclude,
		nodir: false 
	})
	
	const filesToRename = []
	
	for (const filePath of allFiles) {
		const fileName = path.basename(filePath)
		const dirName = path.dirname(filePath)
		
		for (const [oldName, newName] of Object.entries(fileRenames)) {
			if (fileName.includes(oldName)) {
				const newFileName = fileName.replace(new RegExp(oldName, 'gi'), newName)
				const newFilePath = path.join(dirName, newFileName)
				
				filesToRename.push({
					oldPath: filePath,
					newPath: newFilePath,
					oldName,
					newName
				})
				break
			}
		}
	}
	
	log(`📝 Found ${filesToRename.length} files to rename`, 'success')
	return filesToRename
}

async function processFile(filePath) {
	try {
		const content = await fs.readFile(filePath, 'utf8')
		const { newContent, changes } = performReplacements(content, filePath)
		
		if (changes > 0) {
			await fs.writeFile(filePath, newContent, 'utf8')
			log(`✅ Updated ${filePath} (${changes} changes)`, 'success')
			return changes
		}
		
		return 0
	} catch (error) {
		log(`❌ Error processing ${filePath}: ${error.message}`, 'error')
		return 0
	}
}

async function renameFile(oldPath, newPath) {
	try {
		await fs.rename(oldPath, newPath)
		log(`📝 Renamed: ${oldPath} → ${newPath}`, 'success')
		return true
	} catch (error) {
		log(`❌ Error renaming ${oldPath}: ${error.message}`, 'error')
		return false
	}
}

async function main() {
	log('🚀 Starting project rename process...')
	log(`📋 Target name: ${renameSettings.newName}`)
	
	// Step 1: Process file contents
	log('\n📄 Step 1: Processing file contents...')
	const files = await findFiles()
	let totalChanges = 0
	
	for (const file of files) {
		const changes = await processFile(file)
		totalChanges += changes
	}
	
	log(`✅ Content processing complete: ${totalChanges} total changes`, 'success')
	
	// Step 2: Rename files
	log('\n📝 Step 2: Renaming files...')
	const filesToRename = await renameFiles()
	let renamedCount = 0
	
	for (const { oldPath, newPath } of filesToRename) {
		const success = await renameFile(oldPath, newPath)
		if (success) renamedCount++
	}
	
	log(`✅ File renaming complete: ${renamedCount} files renamed`, 'success')
	
	// Step 3: Update configuration files
	log('\n⚙️  Step 3: Updating configuration files...')
	
	// Update package.json in root
	try {
		const rootPackagePath = path.join(process.cwd(), 'package.json')
		const rootPackage = JSON.parse(await fs.readFile(rootPackagePath, 'utf8'))
		
		rootPackage.name = rootPackage.name.replace(/baby/gi, 'codeai')
		rootPackage.displayName = rootPackage.displayName.replace(/baby/gi, 'CodeAI')
		
		await fs.writeFile(rootPackagePath, JSON.stringify(rootPackage, null, 2))
		log('✅ Updated root package.json', 'success')
	} catch (error) {
		log(`⚠️  Warning: Could not update root package.json: ${error.message}`, 'warning')
	}
	
	// Update pnpm-workspace.yaml
	try {
		const workspacePath = path.join(process.cwd(), 'pnpm-workspace.yaml')
		const workspaceContent = await fs.readFile(workspacePath, 'utf8')
		const updatedContent = workspaceContent.replace(/baby/gi, 'codeai')
		await fs.writeFile(workspacePath, updatedContent)
		log('✅ Updated pnpm-workspace.yaml', 'success')
	} catch (error) {
		log(`⚠️  Warning: Could not update pnpm-workspace.yaml: ${error.message}`, 'warning')
	}
	
	log('\n🎉 Project rename completed successfully!', 'success')
	log('\n📋 Summary:')
	log(`   • ${totalChanges} content changes made`)
	log(`   • ${renamedCount} files renamed`)
	log(`   • Configuration files updated`)
	
	log('\n⚠️  Important next steps:')
	log('   1. Review all changes manually')
	log('   2. Update any hardcoded references that might have been missed')
	log('   3. Test the build process')
	log('   4. Update documentation and README files')
	log('   5. Commit changes to version control')
}

// Run the script
main().catch(error => {
	log(`💥 Fatal error: ${error.message}`, 'error')
	process.exit(1)
}) 