# Mythic dithered artwork

The website uses two original illustrations generated with the built-in image-generation tool on 29 November 2026, followed by technical web export. The earlier procedural spindle and Möbius assets and their generators were removed.

| Asset | Placement | Intrinsic size | File bytes |
| --- | --- | --- | ---: |
| `public/artwork/epic-flowers.webp` | Home hero background | 480 × 480 | 44,668 |
| `public/artwork/forest-guardian.webp` | Secondary-page opening background | 360 × 360 | 22,588 |

Both are monochrome, palette-reduced, lossless WebP with transparency and dithered detail. There is no drawing runtime, animation engine, filter, remote image request, or external shadow. Each page loads only its own illustration. The hero loads eagerly; the secondary illustration uses lazy loading. Text and controls sit above the artwork, and only the art's own layer is clipped. Print hides decoration.

Original generation prompts:

## Epic flowers

Built-in image-generation tool, 29 November 2026. Original prompt:

Epic three peony blossoms at different stages: a central open bloom, a smaller sideways bloom and an opening bud, sweeping stems and finely veined leaves. Monumental carved-silk petals, one authored monochrome botanical engraving with stippling and fine ordered dithering. Pure black ink on transparency. No vase, tree, roots, creature, artifact, face, text, logo, orbital rings, circular halo, colored pixels, blur, paper background or drop shadow. Whole composition, square, airy negative space; intended to reduce to 480 pixels behind foreground copy on a light personal blog.

Generated source: `/Users/riz/.codex/generated_images/01a223a5-c8be-7fd2-9b2f-e5b873c54f26/exec-6f264338-d33e-45d0-9f26-571d7267c2f1.png`.

Final project asset: `public/artwork/epic-flowers.webp`. The superseded cosmic tree is removed from the production build. The existing secondary engraving is retained.

## Forest guardian

Use case: stylized-concept. Production secondary-page website illustration, no text or UI. A precise epic mythological DITHERED black-ink engraving of a great sacred deer standing on a small broken mountain outcrop; its enormous branching antlers become a windswept ancient pine canopy, roots thread through the rock. Serene, mysterious, dignified, convincing animal anatomy, unusual memorable silhouette, tiny carved steps in the stone for scale. Cohesive single original object, not a logo, no badge, no frame, no rings, no crystals or runes. Detailed natural-history wood engraving translated into fine 1-bit ordered dithering and stippled black pixels, pure monochrome ink on a genuinely transparent background; no paper, gray rectangular backdrop, gradient, glow, exterior shadow, color, typography. Whole subject visible and centered with breathing room. Approximately square, strong readable silhouette, airy negative spaces between antler branches; intended as a quiet background companion to a floral engraving on a white personal blog. Meticulous and mature, never cartoon or video game mascot.

## Technical export

`node scripts/prepare-artwork.mjs /path/to/flowers-source.png /path/to/forest-source.png` uses the project's Sharp dependency to resize, convert to monochrome, quantize to eight colors with dithering, preserve alpha, and encode lossless WebP. Generated originals remain in the image tool's artifact folder; only the final lightweight assets are shipped. This is asset preparation, not a client-side drawing process.
