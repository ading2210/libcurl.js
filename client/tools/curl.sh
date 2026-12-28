#!/bin/bash

#compile openssl for use with emscripten

set -x
set -e

CORE_COUNT=$(nproc --all)
PREFIX=$(realpath build/prefix)

cd build/src
rm -rf curl
git clone -b 8.23.0-patched --depth=1 https://github.com/ading2210/curl
cd curl

autoreconf -fi
emconfigure ./configure --host i686-linux \
  --disable-shared --disable-threaded-resolver --without-libpsl \
  --disable-netrc --disable-ipv6 --disable-tftp --disable-ntlm-wb \
  --enable-websockets --disable-ftp --disable-file --disable-gopher \
  --disable-imap --disable-mqtt --disable-pop3 --disable-rtsp \
  --disable-smb --disable-smtp --disable-telnet --disable-dict \
  "--with-mbedtls=$PREFIX" "--with-zlib=$PREFIX" \
  "--with-brotli=$PREFIX" "--with-nghttp2=$PREFIX" \
  "--prefix=$PREFIX"

emmake make "-j$CORE_COUNT" CFLAGS="-O3" LIBS="-lbrotlicommon"
emmake make install