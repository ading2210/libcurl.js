#!/bin/bash

#compile nghttp2 for use with emscripten

set -x
set -e

CORE_COUNT=$(nproc --all)
PREFIX=$(realpath build/prefix)

cd build/src
rm -rf nghttp2
git clone -b v1.72.0 --depth=1 https://github.com/nghttp2/nghttp2
cd nghttp2

autoreconf -fi
emconfigure ./configure --host i686-linux --enable-static --disable-shared --enable-lib-only "--prefix=$PREFIX"
emmake make "-j$CORE_COUNT"
make install
