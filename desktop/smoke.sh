set -euo pipefail
node desktop/build.cjs
npm install --no-fund --no-audit --prefix build-tools electron@45.8.3
ELECTRON_ENABLE_LOGGING=1 timeout 90s xvfb-run -a build-tools/node_modules/.bin/electron mac-app --zhitu-self-test --no-sandbox --disable-gpu
