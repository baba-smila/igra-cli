#!/bin/bash

# Navigate to your repository
cd "$(dirname "$0")"

# Stash any uncommitted changes
git stash -u

# Create a temporary branch from the current state
temp_branch="backup-$(date +%Y%m%d%H%M%S)"
git checkout -b $temp_branch

# Force push the temporary branch to the backup branch on GitHub
git push -f origin $temp_branch:backup

# Delete the temporary branch locally
git checkout main
git branch -D $temp_branch

# Apply the stashed changes back
git stash pop