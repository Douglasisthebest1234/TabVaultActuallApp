#!/bin/sh
# Builds the website version of TabVault and publishes it. GitHub Pages serves the gh-pages branch,
# so the build is pushed there. A copy also lives in the top folder of main (index.html, favicon.svg,
# assets/), so the site still works if Pages is ever switched to serve main instead.
# Run it with: npm run deploy:pages
set -e
cd "$(dirname "$0")/.."
remote=$(git remote get-url origin)
npm run build:pages

# gh-pages: just the built website, replaced each time.
(
  cd dist-pages
  touch .nojekyll
  rm -rf .git
  git init -q -b gh-pages
  git add -A
  git commit -q -m "Publish the TabVault website"
  git push -q -f "$remote" gh-pages
  rm -rf .git
)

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
