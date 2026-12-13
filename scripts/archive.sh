#!/bin/bash
set -e

cd "$(dirname "$0")/.."
rm subaduba.zip || true
cd dist
zip -r ../subaduba.zip .
