#!/bin/sh

echo "babycode state is being reset.  This probably doesn't work while VS Code is running."

# Reset the secrets:
sqlite3 ~/Library/Application\ Support/Code/User/globalStorage/state.vscdb \
"DELETE FROM ItemTable WHERE \
    key = 'babycode.baby-code' OR \
    key LIKE 'workbench.view.extension.baby-code%' OR \
    key LIKE 'secret://{\"extensionId\":\"babycode.baby-code\",%';"

# delete all babycode state files:
rm -rf ~/Library/Application\ Support/Code/User/globalStorage/babycode.baby-code/

# clear some of the vscode cache that I've observed contains babycode related entries:
rm -f ~/Library/Application\ Support/Code/CachedProfilesData/__default__profile__/extensions.user.cache
