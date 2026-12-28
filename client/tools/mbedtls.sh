#!/bin/bash

#compile mbedtls for use with emscripten

set -x
set -e

CORE_COUNT=$(nproc --all)
PREFIX=$(realpath build/prefix)

cd build/src
rm -rf mbedtls
git clone -b mbedtls-3.6.7 --recursive --depth=1 https://github.com/Mbed-TLS/mbedtls mbedtls
cd mbedtls

emmake make CFLAGS="-O3" no_test "-j$CORE_COUNT"
make DESTDIR="$PREFIX" install