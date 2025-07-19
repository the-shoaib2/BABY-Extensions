#!/usr/bin/env node

import { spawnSync } from 'child_process'
import fs from 'fs/promises'
import path from 'path'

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
	console.log('📦 Installing required dependencies...')
	
	// Try different package managers in order of preference
	const packageManagers = [
		{ name: 'pnpm', command: 'pnpm', args: ['add', '-D'] },
		{ name: 'yarn', command: 'yarn', args: ['add', '--dev'] },
		{ name: 'npm', command: 'npm', args: ['install', '--save-dev'] }
	]
	
	for (const pm of packageManagers) {
		console.log(`🔍 Trying ${pm.name}...`)
		
		const result = spawnSync(pm.command, [...pm.args, ...deps], {
			stdio: 'pipe',
			shell: true
		})
		
		if (result.status === 0) {
			console.log(`✅ Dependencies installed successfully using ${pm.name}`)
			return
		} else {
			console.log(`⚠️  ${pm.name} not available or failed`)
		}
	}
	
	console.error('❌ Failed to install dependencies with any package manager')
	console.log('💡 Please install dependencies manually:')
	console.log(`   npm install --save-dev ${deps.join(' ')}`)
	console.log(`   or yarn add --dev ${deps.join(' ')}`)
	console.log(`   or pnpm add -D ${deps.join(' ')}`)
	process.exit(1)
}

async function makeScriptExecutable() {
	const scriptPath = path.join(process.cwd(), 'scripts', 'rename-project.js')
	
	try {
		await fs.chmod(scriptPath, 0o755)
		console.log('✅ Made rename script executable')
	} catch (error) {
		console.warn('⚠️  Could not make script executable (this is okay on Windows)')
	}
}

async function main() {
	console.log('🚀 Setting up rename script...')
	
	const missingDeps = await checkDependencies()
	
	if (missingDeps.length > 0) {
		console.log(`📦 Missing dependencies: ${missingDeps.join(', ')}`)
		await installDependencies(missingDeps)
	} else {
		console.log('✅ All dependencies are already installed')
	}
	
	await makeScriptExecutable()
	
	console.log('\n🎉 Setup complete!')
	console.log('\n📋 Usage:')
	console.log('   node scripts/rename-project.js')
	console.log('\n⚠️  Make sure to:')
	console.log('   1. Review rename-config.json and update the target name')
	console.log('   2. Commit your current changes before running the script')
	console.log('   3. Test the script on a backup first')
}

main().catch(error => {
	console.error('💥 Setup failed:', error.message)
	process.exit(1)
}) 