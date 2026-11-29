# Mythic dithered artwork

The website uses two original illustrations generated with the built-in image-generation tool on 29 November 2026, followed by technical web export. The earlier procedural spindle and Möbius assets and their generators were removed.

| Asset | Placement | Intrinsic size | File bytes |
| --- | --- | --- | ---: |
| `public/artwork/cosmic-tree.webp` | Home hero background | 480 × 480 | 44,174 |
| `public/artwork/forest-guardian.webp` | Secondary-page opening background | 360 × 360 | 22,588 |

Both are monochrome, palette-reduced, lossless WebP with transparency and dithered detail. There is no drawing runtime, animation engine, filter, remote image request, or external shadow. Each page loads only its own illustration. The hero loads eagerly; the secondary illustration uses lazy loading. Text and controls sit above the artwork, and only the art's own layer is clipped. Print hides decoration.

Original generation prompts:

## Cosmic tree of life

Built-in image-generation tool, 29 November 2026. Final prompt:

Use case: stylized-concept. Asset type: original hero background artwork for a white, personal literary blog. Primary request: a majestic ancient cosmic tree of life, its broad intricate canopy and exposed intertwining roots carrying a benevolent aura, positive energy reaching out into the whole universe. One carefully authored monochrome engraving with fine ordered dither and stippled ink pixels, reminiscent of an antique natural-history plate translated into a 1-bit computer print. A strong elegant twisting trunk, many individually drawn airy branches, delicate leaves, root filaments that echo the branching canopy. The energy should be visible as sparse finely engraved rays and flowing wisps extending organically outward between a few tiny distant star marks, integrated with the tree, never a generic circular halo. Uplifting, serene, expansive and epic; no face, creature, dragon, hourglass, text, symbols, logo, border, badge, orbital rings or geometric spheres. Pure black and dark silver ink marks on a genuinely transparent background, no white or gray rectangle, no paper texture, no colored pixels, no blurry glow, no exterior drop shadow. Whole tree, canopy, roots and energy strokes fully visible with breathing room around all edges, square composition with natural negative spaces. It will be placed large at low opacity behind crisp foreground text on a light homepage, so avoid a dense black slab. The detail must remain legible after reduction to 480px. Draw a mature distinctive illustration, not a stock logo or game asset.

Generated source: `/Users/riz/.codex/generated_images/01a223a5-c8be-7fd2-9b2f-e5b873c54f26/exec-2f8c29eb-ef04-465c-9334-e05c3aa234a4.png`.

Final project asset: `public/artwork/cosmic-tree.webp`. The superseded hourglass asset is removed.

## Forest guardian

Use case: stylized-concept. Production secondary-page website illustration, no text or UI. A precise epic mythological DITHERED black-ink engraving of a great sacred deer standing on a small broken mountain outcrop; its enormous branching antlers become a windswept ancient pine canopy, roots thread through the rock. Serene, mysterious, dignified, convincing animal anatomy, unusual memorable silhouette, tiny carved steps in the stone for scale. Cohesive single original object, not a logo, no badge, no frame, no rings, no crystals or runes. Detailed natural-history wood engraving translated into fine 1-bit ordered dithering and stippled black pixels, pure monochrome ink on a genuinely transparent background; no paper, gray rectangular backdrop, gradient, glow, exterior shadow, color, typography. Whole subject visible and centered with breathing room. Approximately square, strong readable silhouette, airy negative spaces between antler branches; intended as a quiet background companion to a cosmic-tree engraving on a white personal blog. Meticulous and mature, never cartoon or video game mascot.

## Technical export

`node scripts/prepare-artwork.mjs /path/to/cosmic-tree-source.png /path/to/forest-source.png` uses the project's Sharp dependency to resize, convert to monochrome, quantize to eight colors with dithering, preserve alpha, and encode lossless WebP. Generated originals remain in the image tool's artifact folder; only the final lightweight assets are shipped. This is asset preparation, not a client-side drawing process.
