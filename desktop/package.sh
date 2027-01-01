#!/bin/bash
set -euo pipefail
node desktop/build.cjs
swift desktop/icon.swift
mkdir -p Zhitu.iconset
for size in 16 32 128 256 512; do
  sips -z "$size" "$size" icon-original.png --out "Zhitu.iconset/icon_${size}x${size}.png" >/dev/null
  sips -z "$((size*2))" "$((size*2))" icon-original.png --out "Zhitu.iconset/icon_${size}x${size}@2x.png" >/dev/null
done
iconutil -c icns Zhitu.iconset -o Zhitu.icns
npm install --no-fund --no-audit --prefix build-tools @electron/packager@20.3.1
cat > build-tools/pack.mjs <<'JS'
import {packager} from '@electron/packager';
import path from 'node:path';
import fs from 'node:fs';
const version=fs.readFileSync('desktop/version','utf8').trim();
const results=await packager({dir:path.resolve('mac-app'),out:path.resolve('mac-build'),platform:'darwin',arch:'universal',name:'枝图',executableName:'Zhitu',appBundleId:'com.haleyjen.zhitu',appVersion:version,buildVersion:version,appCopyright:'Haley Jen',icon:path.resolve('Zhitu.icns'),electronVersion:'45.8.3',asar:true,osxSign:false,overwrite:true,prune:false,extendInfo:{NSHumanReadableCopyright:'枝图 · 本机思维导图',LSApplicationCategoryType:'public.app-category.productivity',CFBundleDisplayName:'枝图',CFBundleDevelopmentRegion:'zh_CN'}});
if(results.length!==1)throw Error('Expected a single application');
JS
node build-tools/pack.mjs
bundle=$(find mac-build -maxdepth 2 -name '*.app' -type d -print -quit)
test -n "$bundle"
if [[ "$(basename "$bundle")" != "枝图.app" ]]; then
  target="$(dirname "$bundle")/枝图.app"; mv "$bundle" "$target"; bundle=$target
fi
exe="$bundle/Contents/MacOS/$(/usr/libexec/PlistBuddy -c 'Print :CFBundleExecutable' "$bundle/Contents/Info.plist")"
test -x "$exe"
lipo "$exe" -verify_arch arm64 x86_64
lipo "$bundle/Contents/Frameworks/Electron Framework.framework/Versions/A/Electron Framework" -verify_arch arm64 x86_64
lipo "$exe" -archs
/usr/libexec/PlistBuddy -c 'Print :LSMinimumSystemVersion' "$bundle/Contents/Info.plist" || true
codesign --force --deep --sign - --timestamp=none "$bundle"
codesign --verify --deep --strict --verbose=2 "$bundle"
mkdir -p builds
ditto -c -k --norsrc --keepParent "$bundle" builds/Zhitu-Mac.zip
dest=$(mktemp -d)
ditto -x -k builds/Zhitu-Mac.zip "$dest"
test -d "$dest/枝图.app"
codesign --verify --deep --strict "$dest/枝图.app"
test "$(find "$dest" -mindepth 1 -maxdepth 1 | wc -l | tr -d ' ')" = 1
binary="$dest/枝图.app/Contents/MacOS/$(basename "$exe")"
"$binary" --zhitu-self-test
cp desktop/NOTES.md builds/NOTES.md
cd builds
shasum -a 256 Zhitu-Mac.zip | tee SHA256SUMS
unzip -tq Zhitu-Mac.zip
