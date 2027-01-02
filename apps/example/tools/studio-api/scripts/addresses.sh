# Where a branch's API answers, the page it lets in, its data folder and its container: `. scripts/addresses.sh <branch>`.
# main is what's live; any other branch is a preview at its own subdomain, its name made fit for one.
BRANCH="$1"
SLUG=$(printf '%s' "$BRANCH" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g' | cut -c1-28 | sed -E 's/^-+|-+$//g')

if [ "$BRANCH" = main ]; then
  export STUDIO_API=https://api.example.com
  export STUDIO_ORIGINS=https://studio.example.com
  export STUDIO_FOLDER=
  export API_CONTAINER=studio-api
else
  export STUDIO_API="https://$SLUG.api.example.com"
  export STUDIO_ORIGINS="https://$SLUG.studio.example.com"
  export STUDIO_FOLDER="$SLUG"
  export API_CONTAINER="studio-api-$SLUG"
fi
