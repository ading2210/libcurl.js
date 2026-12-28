#!/bin/bash

set -e
set -x

mkdir -p "build"
cd build
git clone https://github.com/emscripten-core/emsdk.git --depth=1 emsdk
cd emsdk

git pull
./emsdk install 7.0.5
./emsdk activate 7.0.5