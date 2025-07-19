#!/usr/bin/env node

import fs from 'fs/promises'
import path from 'path'
import { spawnSync } from 'child_process'

async function createBackup() {
	const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
	const backupDir = `backup-before-rename-${timestamp}`
	
	console.log(`📦 Creating backup: ${backupDir}`)
	
	// Create backup directory
	await fs.mkdir(backupDir, { recursive: true })
	
	// Copy all files except node_modules, dist, build, out, .git, .turbo
	const excludePatterns = [
		'node_modules',
		'dist',
		'build', 
		'out',
		'.git',
		'.turbo',
		'coverage',
		'backup-*',
		'*.log'
	]
	
	const excludeArgs = excludePatterns.flatMap(pattern => ['--exclude', pattern])
	
	// Use rsync if available, otherwise use cp
	const rsyncResult = spawnSync('rsync', [
		'-av',
		'--exclude', backupDir,
		...excludeArgs,
		'./',
		`${backupDir}/`
	], { stdio: 'pipe' })
	
	if (rsyncResult.status === 0) {
		console.log('✅ Backup created using rsync')
	} else {
		console.log('⚠️  rsync not available, using cp...')
		
		// Fallback to cp (simplified)
		const cpResult = spawnSync('cp', ['-r', './', backupDir], { 
			stdio: 'pipe',
			shell: true 
		})
		
		if (cpResult.status === 0) {
			console.log('✅ Backup created using cp')
		} else {
			console.error('❌ Failed to create backup')
			process.exit(1)
		}
	}
	
	// Create a restore script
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
	
	console.log('✅ Restore script created: restore-backup.sh')
	console.log(`📦 Backup location: ${backupDir}`)
	console.log('\n⚠️  To restore from backup, run:')
	console.log('   ./restore-backup.sh')
}

async function main() {
	console.log('🚀 Creating backup before rename...')
	
	await createBackup()
	
	console.log('\n🎉 Backup completed!')
	console.log('\n📋 Next steps:')
	console.log('   1. Review the backup in the created directory')
	console.log('   2. Run the rename script: node scripts/rename-project.js')
	console.log('   3. If something goes wrong, use restore-backup.sh')
}

main().catch(error => {
	console.error('💥 Backup failed:', error.message)
	process.exit(1)
}) 