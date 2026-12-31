set -eu
export ASTRO_TELEMETRY_DISABLED=1
./node_modules/.bin/astro build
node scripts/copy-legacy-to-dist.js
node scripts/astro-cache-bust-postbuild.js
