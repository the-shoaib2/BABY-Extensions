#!/bin/bash
echo "🔄 Restoring from backup: backup-before-rename-2025-07-19T18-59-56"
echo "⚠️  This will overwrite current files!"

read -p "Are you sure you want to restore? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "📦 Restoring files..."
    rm -rf ./*
    cp -r backup-before-rename-2025-07-19T18-59-56/* ./
    echo "✅ Restore completed"
else
    echo "❌ Restore cancelled"
fi
