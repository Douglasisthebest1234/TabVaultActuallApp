#!/bin/sh
# Builds the website version of TabVault and publishes it. GitHub Pages serves the top folder
# of the main branch, so the built index.html, favicon.svg and assets/ live there.
# Run it with: npm run deploy:pages
set -e
cd "$(dirname "$0")/.."
npm run build:pages
rm -rf assets
cp -R dist-pages/assets dist-pages/index.html dist-pages/favicon.svg .
touch .nojekyll # serve the files as they are
git add index.html favicon.svg assets .nojekyll
if git diff --cached --quiet -- index.html favicon.svg assets .nojekyll; then
  echo "The website is already up to date."
  exit 0
fi
git commit -q -m "Publish the TabVault website" -- index.html favicon.svg assets .nojekyll
git push -q
echo "Published! The website updates in a minute or two."
