# Project Rename System

This system allows you to rename all "baby/Baby" references in the codebase to a custom name of your choice.

## 🚀 Quick Start

1. **Setup the rename system:**
   ```bash
   node scripts/setup-rename.js
   ```

2. **Create a backup (recommended):**
   ```bash
   node scripts/backup-before-rename.js
   ```

3. **Configure your target name:**
   Edit `rename-config.json` and update the `newName` field.

4. **Run the rename script:**
   ```bash
   node scripts/rename-project.js
   ```

## 📋 Configuration

The `rename-config.json` file contains all the configuration for the rename process:

### Basic Settings
```json
{
  "renameSettings": {
    "newName": "CodeAI",           // Your new project name
    "newNameLower": "codeai",      // lowercase version
    "newNameUpper": "CODEAI",      // UPPERCASE version
    "newNameCamel": "codeAI",      // camelCase version
    "newNameKebab": "code-ai",     // kebab-case version
    "newNameSnake": "code_ai",     // snake_case version
    "newDisplayName": "Code AI",   // Display name for VS Code
    "newDescription": "...",       // Project description
    "newPublisher": "codeai",      // Publisher name
    "newHomepage": "https://codeai.dev",
    "newRepository": "https://github.com/CodeAI-Org/codeai"
  }
}
```

### File Patterns
```json
{
  "filePatterns": {
    "include": ["**/*.ts", "**/*.tsx", "**/*.json", "**/*.md"],
    "exclude": ["node_modules/**", "dist/**", "build/**"]
  }
}
```

### Text Replacements
```json
{
  "replacements": {
    "baby": "codeai",
    "Baby": "CodeAI",
    "KILO": "CODEAI",
    "kilocode": "codeai",
    "KiloCode": "CodeAI"
  }
}
```

## 🔧 Scripts Overview

### 1. `scripts/setup-rename.js`
- Installs required dependencies (`glob`, `chalk`)
- Makes the rename script executable
- Sets up the environment

### 2. `scripts/backup-before-rename.js`
- Creates a timestamped backup of your project
- Excludes `node_modules`, `dist`, `build`, etc.
- Creates a restore script for safety

### 3. `scripts/rename-project.js`
- Main rename script that processes all files
- Performs text replacements
- Renames files and directories
- Updates configuration files

## 📁 What Gets Renamed

### Text Content
- All file contents (TypeScript, JavaScript, JSON, Markdown, etc.)
- Package names and dependencies
- Command prefixes and view IDs
- Extension IDs and publisher names
- URLs and repository links

### File Names
- Files containing "baby" in their names
- Directories with "baby" in their names
- Configuration files

### Special Handling
- **package.json files**: Updates name, displayName, description, publisher, repository, homepage, keywords
- **JSON files**: Handles package names, command prefixes, view IDs, extension IDs
- **Configuration files**: Updates workspace files, build configs

## ⚠️ Important Notes

### Before Running
1. **Commit your current changes** to version control
2. **Create a backup** using the backup script
3. **Review the configuration** in `rename-config.json`
4. **Test on a small subset** if possible

### After Running
1. **Review all changes** manually
2. **Test the build process** (`pnpm build`)
3. **Check for any missed references**
4. **Update documentation** and README files
5. **Test the extension** in VS Code

### Potential Issues
- **Hardcoded references**: Some references might be missed if they're in unusual formats
- **Binary files**: Binary files are not processed
- **External dependencies**: Dependencies in `node_modules` are not renamed
- **Git history**: Git history will still contain old names

## 🔄 Restore Process

If something goes wrong, you can restore from backup:

```bash
./restore-backup.sh
```

This will prompt for confirmation and restore all files from the backup.

## 📝 Manual Steps After Rename

After running the script, you may need to manually:

1. **Update any hardcoded references** that were missed
2. **Update documentation** and README files
3. **Update CI/CD configurations** if they reference the old name
4. **Update marketplace listings** if published
5. **Update any external references** (websites, documentation, etc.)

## 🧪 Testing the Rename

To test if the rename was successful:

1. **Build the project:**
   ```bash
   pnpm build
   ```

2. **Run tests:**
   ```bash
   pnpm test
   ```

3. **Check for any build errors** related to missing references

4. **Test the extension** in VS Code to ensure it still works

## 🔍 Finding Missed References

If you suspect some references were missed:

```bash
# Search for any remaining "baby" references
grep -r "baby" . --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=backup-*

# Search for any remaining "Baby" references
grep -r "Baby" . --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=backup-*
```

## 📊 Example Output

When you run the rename script, you'll see output like:

```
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
   • 1,234 content changes made
   • 15 files renamed
   • Configuration files updated
```

## 🆘 Troubleshooting

### Common Issues

1. **Permission denied**: Make sure the script is executable
   ```bash
   chmod +x scripts/rename-project.js
   ```

2. **Dependencies missing**: Run the setup script
   ```bash
   node scripts/setup-rename.js
   ```

3. **Backup failed**: Check disk space and permissions

4. **Build fails after rename**: Check for missed references and update manually

### Getting Help

If you encounter issues:

1. Check the backup directory for the original files
2. Use the restore script to go back
3. Review the error messages for specific issues
4. Check the file permissions and disk space

## 📄 License

This rename system is provided as-is. Always test thoroughly before using in production. 