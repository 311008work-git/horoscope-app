Swiss Ephemeris source snapshot

Archive: swisseph-wasm-d35e7f75a28a196688dbdafc5f4e668c1ee6ba84.tar.gz
Upstream: https://github.com/prolaxu/swisseph-wasm
Revision: d35e7f75a28a196688dbdafc5f4e668c1ee6ba84
npm release: swisseph-wasm@0.1.0

This upstream source snapshot includes the wrapper, vendored Swiss Ephemeris
C source, ephemeris data, build scripts, and upstream license notices.
The shipped wasm/swisseph.wasm, wasm/swisseph.data, wasm/swisseph.js and
src/swisseph.js match this revision's Git blobs (checked 2026-09-09).

The wrapper declares GPL-3.0-or-later; underlying Swiss Ephemeris is available
under AGPL or the Professional License. This app uses the AGPL option.
The upstream license notices are preserved in the source archive.
See THIRD_PARTY_LICENSES.txt and AGPL-3.0.txt at the app base URL.

To rebuild in Bash with Emscripten and Node.js installed:
  tar -xzf swisseph-wasm-d35e7f75a28a196688dbdafc5f4e668c1ee6ba84.tar.gz
  cd swisseph-wasm-d35e7f75a28a196688dbdafc5f4e668c1ee6ba84
  bash init-dependency.sh
  bash compile.sh
  npm test

The upstream build does not pin the exact Emscripten version. These are
upstream build instructions; this app has not verified a bit-identical
rebuild. Use docs/WASM_SOURCE.md in the app repository for more details.
