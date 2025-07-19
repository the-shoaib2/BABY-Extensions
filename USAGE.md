# Quick Usage Guide

## 🚀 One-Command Rename (Recommended)

Simply run this command and follow the prompts:

```bash
node scripts/rename-all-in-one.js
```

This will:
1. Ask for your new project name
2. Install required dependencies (automatically tries npm, yarn, pnpm)
3. Create a backup
4. Generate configuration
5. Run the rename process
6. Provide next steps

**If you get dependency errors, run this first:**
```bash
node scripts/install-deps.js
```

## 🔧 Step-by-Step Process

If you prefer to do it step by step:

### 1. Setup
```bash
node scripts/setup-rename.js
```

**Or if you have dependency issues:**
```bash
node scripts/install-deps.js
```

### 2. Configure (Optional)
```bash
node scripts/configure-rename.js
```
Or manually edit `rename-config.json`

### 3. Create Backup
```bash
node scripts/backup-before-rename.js
```

### 4. Run Rename
```bash
node scripts/rename-project.js
```

## 📋 Example

```bash
$ node scripts/rename-all-in-one.js

🚀 Baby Code Project Rename - All-in-One Script
================================================

Enter your new project name (e.g., CodeAI, DevAssistant, etc.): CodeAI

📋 Generating configuration...
📋 Generated name variants:
   • Display Name: Code AI
   • Package Name: codeai
   • Publisher: codeai
   • Homepage: https://codeai.dev
   • Repository: https://github.com/CodeAI-Org/codeai

Does this look correct? (y/N): y

🔧 Checking dependencies...
✅ All dependencies are already installed

📦 Creating backup...
✅ Backup created using rsync
✅ Restore script created: restore-backup.sh

💾 Saving configuration...
✅ Configuration saved to rename-config.json

🔄 Starting rename process...
🚀 Starting project rename process...
📋 Target name: CodeAI

📄 Step 1: Processing file contents...
🔍 Finding files to process...
📁 Found 847 files to process
✅ Updated src/extension.ts (23 changes)
✅ Updated src/package.json (12 changes)
✅ Updated webview-ui/src/App.tsx (8 changes)
✅ Content processing complete: 1,234 total changes

📝 Step 2: Renaming files...
🔄 Finding files to rename...
📝 Found 15 files to rename
📝 Renamed: src/kilocode.ts → src/codeai.ts
📝 Renamed: webview-ui/src/kilocode/ → webview-ui/src/codeai/
✅ File renaming complete: 15 files renamed

⚙️  Step 3: Updating configuration files...
✅ Updated root package.json
✅ Updated pnpm-workspace.yaml

🎉 Project rename completed successfully!

📋 Summary:
   • Configuration generated and saved
   • Backup created
   • All files processed and renamed

⚠️  Important next steps:
   1. Review all changes manually
   2. Test the build process: pnpm build
   3. Check for any missed references
   4. Update documentation and README files
   5. Commit changes to version control

🔄 If something goes wrong, restore from backup:
   ./restore-backup.sh
```

## 🔄 Restore from Backup

If something goes wrong:

```bash
./restore-backup.sh
```

## 🧪 Test After Rename

```bash
# Build the project
pnpm build

# Run tests
pnpm test

# Check for missed references
grep -r "baby" . --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=backup-*
```

## 📁 Files Created

- `rename-config.json` - Configuration file
- `backup-before-rename-YYYY-MM-DD-HH-MM-SS/` - Backup directory
- `restore-backup.sh` - Restore script

## ⚠️ Important Notes

- Always commit your changes before running the rename
- The backup is your safety net - don't delete it until you're sure everything works
- Test the build process after renaming
- Some hardcoded references might need manual updates
- Git history will still contain old names 