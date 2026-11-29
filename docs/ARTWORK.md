# Mythic dithered artwork

The website uses two original illustrations generated with the built-in image-generation tool on 29 November 2026, followed by technical web export. The earlier procedural spindle and Möbius assets and their generators were removed.

| Asset | Placement | Intrinsic size | File bytes |
| --- | --- | --- | ---: |
| `public/artwork/mountain-guardian.webp` | Home hero background | 480 × 480 | 39,450 |
| `public/artwork/forest-guardian.webp` | Secondary-page opening background | 360 × 360 | 22,588 |

Both are monochrome, palette-reduced, lossless WebP with transparency and dithered detail. There is no drawing runtime, animation engine, filter, remote image request, or external shadow. Each page loads only its own illustration. The hero loads eagerly; the secondary illustration uses lazy loading. Text and controls sit above the artwork, and only the art's own layer is clipped. Print hides decoration.

Original generation prompts:

## Mountain guardian

Use case: stylized-concept. Production website background illustration, no text or UI. Create an original epic mythological black-ink DITHERED engraving: a colossal antlered serpentine dragon, a mountain guardian, winding in an expressive open S around a jagged floating limestone island with wind-bent ancient pines and tiny weathered stone stairs. Dragon's elegant horned head is clearly readable in the upper right, organic scaled body coils down across the rock, long whiskers, majestic quiet presence. Strong coherent silhouette and meticulous natural rock/root/scale details, not a logo, not cute, no circles or orbital rings, no crystals. Pure monochrome black ink marks and fine ordered halftone/dither stippling on genuinely transparent background; no gray rectangle, paper, colored pixels, shadow, gradients, lettering, clouds of smoke or soft glow. Entire subject within frame with generous clear space, approximately square. Think a rediscovered natural-history wood engraving rendered through a 1990s 1-bit computer, authored and dramatic with real anatomical detail. This will be shown large at low opacity behind dark reading text on a white personal blog, so compose a flowing open silhouette with negative space and avoid a solid black slab.

## Forest guardian

Use case: stylized-concept. Production secondary-page website illustration, no text or UI. A precise epic mythological DITHERED black-ink engraving of a great sacred deer standing on a small broken mountain outcrop; its enormous branching antlers become a windswept ancient pine canopy, roots thread through the rock. Serene, mysterious, dignified, convincing animal anatomy, unusual memorable silhouette, tiny carved steps in the stone for scale. Cohesive single original object, not a logo, no badge, no frame, no rings, no crystals or runes. Detailed natural-history wood engraving translated into fine 1-bit ordered dithering and stippled black pixels, pure monochrome ink on a genuinely transparent background; no paper, gray rectangular backdrop, gradient, glow, exterior shadow, color, typography. Whole subject visible and centered with breathing room. Approximately square, strong readable silhouette, airy negative spaces between antler branches; intended as a quiet background companion to a mountain-dragon engraving on a white personal blog. Meticulous and mature, never cartoon or video game mascot.

## Technical export

`node scripts/prepare-artwork.mjs /path/to/mountain-source.png /path/to/forest-source.png` uses the project's Sharp dependency to resize, quantize to eight colors with dithering, preserve alpha, and encode lossless WebP. Generated originals remain in the image tool's artifact folder; only the final lightweight assets are shipped. This is asset preparation, not a client-side drawing process.
