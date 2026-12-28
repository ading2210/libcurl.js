#!/bin/bash

#export ca certs to a c header file

set -e
set -x

PREFIX="$(realpath build/prefix)"
CACERT_FILE="$(realpath build/cacert.pem)"
CACERT_HEADER="$PREFIX/include/cacert.h"

CACERT_DIR="$(dirname "$CACERT_FILE")"
REPLACE_STR="$(echo "$CACERT_DIR" | tr '/-' '_')"

if [ ! -f "$CACERT_HEADER" ]; then
  wget "https://curl.se/ca/cacert.pem" -O "$CACERT_FILE"
  python3 tools/gen_cert.py "$CACERT_FILE" > "$CACERT_HEADER"
fi
