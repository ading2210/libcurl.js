#!/bin/bash

#build all deps

set -e
mkdir -p build/src

PREFIX=$(realpath build/prefix)
mkdir -p "$PREFIX"

if [ ! -f "$PREFIX/lib/libmbedtls.a" ]; then
  tools/mbedtls.sh
fi
if [ ! -f "$PREFIX/lib/libcjson.a" ]; then
  tools/cjson.sh
fi
if [ ! -f "$PREFIX/lib/libz.a" ]; then
  tools/zlib.sh
fi
if [ ! -f "$PREFIX/lib/libbrotlienc.a" ]; then
  tools/brotli.sh
fi
if [ ! -f "$PREFIX/lib/libnghttp2.a" ]; then
  tools/nghttp2.sh
fi
if [ ! -f "$PREFIX/lib/libcurl.a" ]; then
  tools/curl.sh
fi