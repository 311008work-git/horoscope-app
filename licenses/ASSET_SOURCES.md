# Bundled assets and license provenance

License texts retrieved 2026-09-09. Original upstream notices are preserved.

## Swiss Ephemeris

`public/swisseph/swisseph.wasm` and `swisseph.data` are distributed with
`swisseph-wasm@0.1.0` (https://github.com/prolaxu/swisseph-wasm).
The wrapper declares GPL-3.0-or-later. Its package notice is preserved in the
generated notices, with the full GNU GPL v3 supplied separately.

The underlying Swiss Ephemeris is by Astrodienst AG; authors Dieter Koch and
Alois Treindl. The authoritative dual-license notice is reproduced from
https://raw.githubusercontent.com/aloistr/swisseph/master/LICENSE in Swiss-Ephemeris.txt.
Official licensing: https://www.astro.com/swisseph/swephinfo_e.htm
This project follows the AGPL option. Advertising alone does not determine
which option applies. The wrapper's commercial-use wording is its own notice;
consult the underlying project's official licensing terms.
Full GPL text: https://www.gnu.org/licenses/gpl-3.0.txt
Full AGPL text: https://www.gnu.org/licenses/agpl-3.0.txt

The source snapshot matching the shipped WASM, data and JavaScript is bundled
at public/source/swisseph-wasm-d35e7f75a28a196688dbdafc5f4e668c1ee6ba84.tar.gz.
It includes C sources, ephemeris data and build scripts from npm gitHead
d35e7f75a28a196688dbdafc5f4e668c1ee6ba84. Hashes are in wasm-source.json.
See docs/WASM_SOURCE.md for provenance, build steps and verification limits.
The exact upstream Emscripten version is unspecified; a byte-identical source
rebuild has not been verified. The app's own corresponding source URL must
still be set when its GitHub repository is published.

## Timezone boundary database

`public/timezone-data/timezones-1970.geojson.*` are the boundary lookup assets
used by browser-geo-tz, whose default distribution is
https://kevmo314.github.io/browser-geo-tz/data/ .
The data derives from node-geo-tz and timezone-boundary-builder / OpenStreetMap.
The original release identifier was not recorded when these assets were added;
the generated SHA-256 hashes identify the exact files currently shipped.
The database files are provided under ODbL-1.0; the app's AGPL does not replace
this data license. The same database files are available under /timezone-data/
relative to the deployed app base path and included in the source repository.

© OpenStreetMap contributors — https://www.openstreetmap.org/copyright
Data license: https://raw.githubusercontent.com/evansiroky/timezone-boundary-builder/master/DATA_LICENSE
Data project: https://github.com/evansiroky/timezone-boundary-builder
Lookup data project: https://github.com/evansiroky/node-geo-tz
node-geo-tz notice: https://raw.githubusercontent.com/evansiroky/node-geo-tz/master/LICENSE.md

## Supplemental npm notice

stream-source@0.3.5 has no LICENSE file upstream or in its npm package.
Its supplement records the package.json license declaration, the shipped
copyright banner, and standard BSD-3-Clause terms, with provenance explicit.
Other package notices are extracted verbatim from installed LICENSE/COPYING/
NOTICE files, including nested notices and the murmurhash-js README section.
