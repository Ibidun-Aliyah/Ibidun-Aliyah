#!/bin/sh
# Copies the web app from src/ into www/ and wraps index.html in a full HTML
# document (the published web version gets this wrapper from its host).
set -e
cd "$(dirname "$0")/.."
rm -rf www
mkdir -p www
cp src/*.css src/*.js www/
{
  printf '%s\n' '<!doctype html>' '<html lang="en">' '<head>' '<meta charset="utf-8">' \
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">' \
    '<meta name="theme-color" content="#f3ece1">' \
    '<style>html,body{margin:0;height:100%}img{max-width:100%}[hidden]{display:none!important}</style>' \
    '</head>' '<body>'
  cat src/index.html
  printf '%s\n' '</body>' '</html>'
} > www/index.html
echo "www/ built"
