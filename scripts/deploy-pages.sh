#!/bin/sh
# Builds the website version of TabVault and publishes it to the gh-pages branch, which GitHub Pages serves.
# Run it with: npm run deploy:pages
set -e
cd "$(dirname "$0")/.."
remote=$(git remote get-url origin)
npm run build:pages
cd dist-pages
touch .nojekyll # serve the files as they are
rm -rf .git
git init -q -b gh-pages
git add -A
git commit -q -m "Publish the TabVault website"
git push -q -f "$remote" gh-pages
rm -rf .git
echo "Published! GitHub Pages updates in a minute or two."
