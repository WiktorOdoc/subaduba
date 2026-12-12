#!/bin/bash
set -e

cd "$(dirname "$0")/.."
rm subadub.zip || true
cd dist
zip -r ../subadub.zip .
