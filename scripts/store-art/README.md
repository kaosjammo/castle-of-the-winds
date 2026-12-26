# The Last Beacon: Undertow store art

From the repository root, run `node scripts/store-art/build.mjs`. Install
Node.js 22+, the librsvg `rsvg-convert` command and ImageMagick 7
(`magick`) first. The build needs no network connection or fonts.
The local export used librsvg 2.63.5 and ImageMagick 7.1.2-38. Raster
bytes can differ with other versions.

The script writes twelve upload candidates to `dist/store/art/` and
their editable vector sources to `dist/store/art/svg/`. It verifies
dimensions, colour channels and bit depth on export. Both Steam headers
share one composition. The library hero carries no lettering so Steam
can position the transparent logo separately. The Play feature graphic
is RGB and the Play icon is RGBA with square, full-bleed artwork.

The lighthouse, ships, sea, heraldic stars and capital letters are
original AI-assisted SVG drawings defined in [scene.mjs](scene.mjs) and
[lettering.mjs](lettering.mjs). No game screenshots, external illustrations
or typefaces are embedded. A seeded sequence varies the spray and print
texture. Rebuild after changing the composition or lettering.

These exports use a working title. Check the chosen name, the publisher’s
asset disclosures and the latest [store requirements](../../docs/release/assets.md)
before submitting. Capture actual gameplay separately.
