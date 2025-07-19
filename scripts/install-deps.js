#!/usr/bin/env node

import { spawnSync } from 'child_process'

console.log('📦 Installing required dependencies for rename script...')

const deps = ['glob', 'chalk']

// Try different package managers
const packageManagers = [
	{ name: 'npm', command: 'npm', args: ['install', '--save-dev'] },
	{ name: 'yarn', command: 'yarn', args: ['add', '--dev'] },
	{ name: 'pnpm', command: 'pnpm', args: ['add', '-D'] }
]

let installed = false

for (const pm of packageManagers) {
	console.log(`🔍 Trying ${pm.name}...`)
	
	const result = spawnSync(pm.command, [...pm.args, ...deps], {
		stdio: 'inherit',
		shell: true
	})
	
	if (result.status === 0) {
		console.log(`✅ Dependencies installed successfully using ${pm.name}`)
		installed = true
		break
	} else {
		console.log(`⚠️  ${pm.name} not available or failed`)
	}
}

if (!installed) {
	console.log('\n❌ Could not install dependencies automatically')
	console.log('\n💡 Please install manually using one of these commands:')
	console.log(`   npm install --save-dev ${deps.join(' ')}`)
	console.log(`   yarn add --dev ${deps.join(' ')}`)
	console.log(`   pnpm add -D ${deps.join(' ')}`)
	console.log('\nAfter installing, you can run:')
	console.log('   node scripts/rename-all-in-one.js')
	process.exit(1)
}

console.log('\n🎉 Dependencies installed! You can now run:')
console.log('   node scripts/rename-all-in-one.js') 