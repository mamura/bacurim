#!/bin/sh
set -eu
node deploy/check-runtime.mjs
exec node server.js
