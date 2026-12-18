#!/bin/sh
# Construit js/h3d.min.js à partir de src/h3d.js (three.js inclus).
# Prérequis : npm i three esbuild (dans un dossier de travail, NODE_PATH pointant dessus).
set -e
cd "$(dirname "$0")/.."
NM=${NM:-/home/claude/npm3/node_modules}
NODE_PATH=$NM "$NM/.bin/esbuild" src/h3d.js --bundle --minify --format=iife --target=es2020 --legal-comments=none --outfile=js/h3d.min.js --log-level=warning
