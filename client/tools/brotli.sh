#!/bin/bash

#compile brotli for use with emscripten

set -x
set -e

CORE_COUNT=$(nproc --all)
PREFIX=$(realpath build/prefix)

cd build/src
rm -rf brotli
git clone -b v1.2.0 --depth=1 https://github.com/google/brotli
cd brotli

emcmake cmake . -DCMAKE_BUILD_TYPE=Release -DCMAKE_INSTALL_PREFIX="$PREFIX"
cmake --build . --config Release --target install