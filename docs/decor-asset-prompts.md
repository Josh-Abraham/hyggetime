# Decor asset prompt pack (ChatGPT image generation)

Transparent PNG decorations overlaid on looping winter-scene videos. Two sets: "Christmas Magic" (classic, 11 assets) and "Disney Christmas Magic" (fairytale, 6 assets).

## How to run this

1. One ChatGPT conversation per set. Do not mix sets; style drifts across conversations.
2. First message in each conversation (style anchor), paste this and say "Match this style for everything that follows. Reply 'ready'.":

   > Create a realistic artificial Christmas pine garland, hanging as a gentle drooping swag between two anchor points, like draped across the top of a window. Dense dark green pine needles, scattered glossy red and green glass baubles with gold swirl detail, clusters of red berries, and small unlit multicolor mini light bulbs (warm white, red, green, blue) woven through it. Photorealistic product-photo quality, soft even lighting, no shadow, no background, no props. Isolated on a fully transparent background, PNG with alpha. Very wide format, about 3:1, garland filling the frame edge to edge with no empty margin, as high resolution as you can.

   If you already have the garland image, attach it too and say "this is the reference look".
3. Then paste one asset prompt at a time. Generate 3-4 variants per asset and keep the best. If the style drifts, re-attach the garland.
4. Check transparency on every file (see below) before keeping it.
5. Every asset is a single isolated piece. Any light-bearing asset is generated UNLIT with bulbs clearly visible and well separated: the app draws the glows.

### Checking transparency

- The generator sometimes paints a fake checkerboard into the pixels instead of real alpha.
- Open the PNG in Preview (or Finder Quick Look). Real transparency shows the viewer's own background: in Preview the area is plain white or follows the window colour, and changes if you toggle the window background or drag the image onto a coloured desktop. A painted-in checkerboard looks like grey/white squares that stay put and have soft, uneven edges.
- Quick test: in Preview, Tools > Instant Alpha, click the background. Or drop the file into a page with a coloured background. If squares remain, it is fake.
- Terminal check: `sips -g hasAlpha file.png` should print `hasAlpha: yes` (necessary but not sufficient; still look at it).
- Also look at the edges for a white or grey halo around the object.

### When a background remover is needed

If the file has fake checkerboard, a solid white/grey background, or a halo, run it through remove.bg or Photoroom and re-check. Prefer re-prompting once or twice first; removers can chew thin parts (wire, wings, sparkles, needles). For thin or glowing pieces (assets 6, 10, 11 and the Disney trail) ask the generator for a solid flat black or magenta background as a fallback, then remove it, and check edges.

### Naming convention

`decor-<set>-<asset>-<variant>.png`, lowercase, hyphens. Sets: `classic`, `disney`. Examples: `decor-classic-garland-mantel-a.png`, `decor-classic-fairy-wings-up.png`, `decor-disney-tree-a.png`. Keep the winning variant as `-a`; rejects go in a `rejects/` folder.

### Shared suffix

Every prompt below already ends with the transparency block. In case it needs to be repeated in a follow-up, it is:

> Isolated on a fully transparent background, PNG with real alpha channel transparency, not a checkerboard pattern, no white background, no shadow, no props. Photorealistic product-photo quality, soft even lighting, as high resolution as you can.

---

# Set 1: Christmas Magic

## 1. Straight mantel garland

- Filename: `decor-classic-garland-mantel-a.png`
- Used for: laid along a fireplace mantel or shelf edge.
- Aspect / size: 4:1, e.g. 2400x600 or larger.

Prompt:

```
Create a realistic artificial Christmas pine garland, laid out perfectly straight and horizontal, as if resting along a fireplace mantel, front view. Dense dark green pine needles, scattered glossy red and green glass baubles with gold swirl detail, clusters of red berries, a few small pinecones, and small unlit multicolor mini light bulbs (warm white, red, green, blue) woven through it, each bulb clearly visible and well separated. Slightly fuller in the middle, evenly thick, ends trimmed naturally. Photorealistic product-photo quality, soft even lighting, no shadow, no background, no props. Isolated on a fully transparent background, real alpha channel transparency, not a checkerboard pattern, no white background. Very wide format, 4:1, garland filling the frame edge to edge with no empty margin, as high resolution as you can.
```

Notes / variants: ask for "same garland without baubles" (plain greenery) and "with gold ribbon bows at both ends". Keep the bottom edge flat enough to sit on a surface.

Check: real alpha; bottom edge is horizontal; bulbs visible and unlit; no cut-off ends.

## 2. Window-corner swag

- Filename: `decor-classic-swag-corner-a.png`
- Used for: top corner of a window, drooping from one anchor point.
- Aspect / size: 2:1, e.g. 1600x800.

Prompt:

```
Create a short realistic artificial Christmas pine garland swag for the corner of a window: it hangs from an anchor point at the top left, drooping in a curve and ending in a loose hanging tail at the right, front view. Dense dark green pine needles, a few glossy red and gold glass baubles, clusters of red berries, a small red velvet bow at the anchor point, and small unlit multicolor mini light bulbs woven through it, clearly visible and well separated. Photorealistic product-photo quality, soft even lighting, no shadow, no background, no props. Isolated on a fully transparent background, real alpha channel transparency, not a checkerboard pattern, no white background. Wide format, 2:1, swag filling the frame with no empty margin, as high resolution as you can.
```

Notes / variants: ask for the mirrored version (anchor top right), or flip the file yourself (check the bow is not text-bearing, so flipping is safe).

Check: real alpha; the anchor point sits in the top corner of the frame so it can be placed on a window corner; no hard crop.

## 3. Wreath with red bow

- Filename: `decor-classic-wreath-a.png`
- Used for: hung on a window or wall.
- Aspect / size: 1:1, e.g. 2048x2048.

Prompt:

```
Create a realistic artificial Christmas wreath, perfectly round, front-facing, with a large red velvet bow at the bottom. Dense dark green pine needles, a few glossy red and gold glass baubles, clusters of red berries, small pinecones, and a thin ring of small unlit mini light bulbs (warm white) woven through it, clearly visible and well separated. No hanging hook or ribbon loop. Photorealistic product-photo quality, soft even lighting, no shadow, no background, no props. Isolated on a fully transparent background, real alpha channel transparency, not a checkerboard pattern, no white background. Square format, 1:1, wreath filling the frame with no empty margin, as high resolution as you can.
```

Notes / variants: ask for a version without bulbs and one with a hanging ribbon loop at the top.

Check: real alpha; the hole in the middle of the wreath is transparent (generators often fill it with background); bow not cropped.

## 4. Decorated Christmas tree

- Filename: `decor-classic-tree-a.png`
- Used for: standing in a corner of a room scene.
- Aspect / size: 2:3 (portrait), e.g. 1600x2400.

Prompt:

```
Create a realistic decorated artificial Christmas tree, full tree from the golden star topper down to a plain dark trunk base and a simple round metal tree stand, front view, perfectly upright. Dense dark green pine branches, glossy red and gold glass baubles evenly spread, a single unlit string of small multicolor mini light bulbs (warm white, red, green, blue) spiralling around the tree on a thin dark green wire, each bulb clearly visible and well separated, and a gold star topper. No gifts, no tree skirt, no background, no props. Photorealistic product-photo quality, soft even lighting, no shadow. Isolated on a fully transparent background, real alpha channel transparency, not a checkerboard pattern, no white background. Portrait format, 2:3, whole tree visible, tip of the star at the top edge and the stand at the bottom edge with no empty margin, as high resolution as you can.
```

Notes / variants: ask for a slimmer version, a snow-flocked version, and a version with a red tree skirt. Presents can be a separate asset later.

Check: real alpha; whole tree including star and stand; bulbs unlit and separated; no gaps filled with white between branches.

## 5. Three stockings

- Filename: `decor-classic-stockings-a.png`
- Used for: hung from a mantel, as a row.
- Aspect / size: about 3:2, e.g. 2400x1600.

Prompt:

```
Create three realistic Christmas stockings hanging side by side in a row, as if hanging from a mantel, front view: one red with a white fur cuff, one green with a white fur cuff, one red and white striped knit with a cream cuff. Each stocking has a small gold hanging loop at the top and a simple festive detail (a gold bell, a sewn star, or a snowflake pattern). Each stocking hangs straight down with a small gap between them. Photorealistic product-photo quality, soft even lighting, no shadow, no background, no props, no mantel, no hooks. Isolated on a fully transparent background, real alpha channel transparency, not a checkerboard pattern, no white background. Landscape format, 3:2, stockings filling the frame with no empty margin at the top where the loops are, as high resolution as you can.
```

Notes / variants: ask for a version with names left blank on the cuffs. If the three come out touching, regenerate or ask for "wider gaps". If you want to place them individually, ask for "the same three stockings, each on its own, one image each".

Check: real alpha; loops are at the top edge in one line so they hang from the same height; stockings are separate.

## 6. Unlit string-lights strand

- Filename: `decor-classic-lights-strand-a.png`
- Used for: draped in a swag across a window or shelf; the app draws the glow on each bulb.
- Aspect / size: 4:1, e.g. 2400x600.

Prompt:

```
Create a realistic strand of Christmas string lights hanging as a gentle drooping swag between two ends, front view. Thin dark green wire, about 20 small classic warm-white mini light bulbs with small dark sockets, evenly spaced along the wire with clear gaps, every bulb UNLIT and clearly visible and well separated from the others. No greenery, no baubles, no props. Photorealistic product-photo quality, soft even lighting, no shadow, no background. Isolated on a fully transparent background, real alpha channel transparency, not a checkerboard pattern, no white background. Very wide format, 4:1, the swag filling the frame edge to edge with the wire ends touching the left and right edges, as high resolution as you can.
```

Notes / variants: ask for a straight (non-drooping) version, a deeper-swag version, and a multicolor bulb version (red, green, blue, warm white, unlit).

Check: real alpha (thin wire often gets a halo); every bulb visible and apart; bulbs unlit (no glow painted in); wire ends reach the frame edges.

## 7. Unlit candle cluster with holly

- Filename: `decor-classic-candles-a.png`
- Used for: on a mantel or shelf; the app draws the flames.
- Aspect / size: 1:1, e.g. 1600x1600 (a ~4:3 crop is fine).

Prompt:

```
Create a realistic cluster of three cream-white pillar candles of different heights (tall, medium, short), standing together, front view, with a small sprig of holly leaves and red berries and a little pine at the base. All candles UNLIT: clean white wicks, no flame, no glow, no smoke. Photorealistic product-photo quality, soft even lighting, no shadow, no background, no props, no candle holder or plate. Isolated on a fully transparent background, real alpha channel transparency, not a checkerboard pattern, no white background. Square format, 1:1, arrangement filling the frame with the base at the bottom edge and no empty margin, as high resolution as you can.
```

Notes / variants: ask for a red candle version and a version with a gold ribbon around the tallest candle. Wicks should be clearly visible and pointing straight up so flames can be placed on them.

Check: real alpha; no flame; three wicks clearly visible and separated; flat base.

## 8. Plate of Christmas cookies

- Filename: `decor-classic-cookies-a.png`
- Used for: on a table, shelf or mantel.
- Aspect / size: 2:1, e.g. 2000x1000.

Prompt:

```
Create a realistic plate of Christmas cookies, slightly angled three-quarter view from just above, on a simple white ceramic plate with a thin gold rim. About 10 iced sugar cookies and gingerbread cookies in festive shapes (star, tree, gingerbread man, round with red sprinkles), laid out so each cookie is clearly separate and fully visible, not stacked or overlapping. Photorealistic product-photo quality, soft even lighting, no shadow, no background, no props, no table, no napkin. Isolated on a fully transparent background, real alpha channel transparency, not a checkerboard pattern, no white background. Wide format, 2:1, plate filling the frame with no empty margin, as high resolution as you can.
```

Notes / variants: ask for the same plate with one cookie missing (useful for the Santa-hand pickup in asset 9), and a version with a few cookies fewer. Ask for a milk-glass-free version only; keep it to the plate.

Check: real alpha; the plate is not blended with a white background (white plate on a white fake background is the classic failure); cookies separate.

## 9. Santa-style sleeve and glove (two poses)

- Filenames: `decor-classic-santa-hand-open-a.png`, `decor-classic-santa-hand-cookie-a.png`
- Used for: slides in from the left screen edge, grabs a cookie, pulls back.
- Aspect / size: 3:1, e.g. 2400x800, both poses on the same canvas size with the sleeve cut at the same place so they swap cleanly.

Prompt, pose 1 (open, reaching):

```
Create a realistic Santa-style arm, side view, entering from the left edge of the frame and reaching to the right: a red velvet sleeve with a thick white fur cuff and a white glove, the gloved hand extended to the right with fingers curled in a grabbing pose, palm facing down. The sleeve is cut straight off at the left edge of the frame (extends beyond the frame) so it can slide in from the screen edge. No body, no beard, no face, no background, no props. Photorealistic product-photo quality, soft even lighting, no shadow. Isolated on a fully transparent background, real alpha channel transparency, not a checkerboard pattern, no white background. Wide format, 3:1, the arm occupying the full width with no empty margin, as high resolution as you can.
```

Prompt, pose 2 (holding a cookie), send in the same conversation right after pose 1:

```
Same arm, same sleeve, same fur cuff, same glove, same camera angle, same position and same canvas size as the previous image, but the gloved hand is now closed in a gentle grip holding one round iced Christmas cookie with red and green sprinkles between the thumb and fingers, the cookie clearly visible. Same transparent background, real alpha channel transparency, not a checkerboard pattern, no white background, no shadow, 3:1, as high resolution as you can.
```

Notes / variants: if the second pose changes the sleeve position, ask "keep the sleeve exactly identical, change only the hand". If it still drifts, take pose 1, ask for an edit that only changes the hand. Align the two images by the cuff when placing.

Check: real alpha; white glove and white fur against a fake white background are the likeliest failure, so view on a dark colour; sleeve cut at the left edge in both; the cookie is visible and round in pose 2; the arm is in the same place in both frames.

## 10. Tiny fairy light (two frames)

- Filenames: `decor-classic-fairy-wings-up.png`, `decor-classic-fairy-wings-down.png`
- Used for: a small flitting fairy light; the app animates between the two frames and adds glow.
- Aspect / size: 1:1, e.g. 512x512 each. Small design; the subject should occupy roughly the central 60 percent so wings have room.

Prompt, frame 1:

```
Create a tiny fairy light: a small warm golden-white glowing orb about the size of a marble, with two delicate translucent iridescent wings, one on each side, held UP and slightly raised above the orb, front view, symmetrical. Simple design, clean shapes, soft warm glow only inside the orb itself, no halo or glow spreading outside it. No body, no face, no limbs, no hair, no background, no props. Soft even lighting, no shadow. Isolated on a fully transparent background, real alpha channel transparency, not a checkerboard pattern, no white background. Square format, 1:1, as high resolution as you can.
```

Prompt, frame 2 (same conversation):

```
Same fairy light, same orb size, same position at the exact centre of the frame, same style and colours, but the two translucent wings are now pointing DOWN and slightly outward, below the orb. Same transparent background, real alpha channel transparency, not a checkerboard pattern, no white background, no shadow, square 1:1.
```

Notes / variants: ask for a pale blue and a pale pink version of the orb for variety. Keep the orb at the same pixel position in both frames, otherwise the animation jumps.

Check: real alpha (translucent wings are the hardest part, they often come out white or grey-filled); orb at the same spot in both frames; no baked-in glow halo that would show as a pale disk on the dark scene.

## 11. Sparkle / pixie-dust trail strip

- Filename: `decor-classic-sparkle-trail-a.png`
- Used for: a trail left behind the fairy light.
- Aspect / size: 4:1, e.g. 2000x500.

Prompt:

```
Create a horizontal trail of pixie dust: soft gold four-pointed star-shaped sparkles and tiny round glints of different sizes scattered along a horizontal line through the middle of the frame, larger and denser on the right end, fading to tiny and sparse on the left end. Warm gold with a hint of white at the cores. Clean crisp shapes, no background, no smoke, no clouds, no props. Isolated on a fully transparent background, real alpha channel transparency, not a checkerboard pattern, no white background, no shadow. Very wide format, 4:1, as high resolution as you can.
```

Notes / variants: ask for a silver-white version and a denser version. If the generator will not produce clean alpha for this, ask for gold sparkles on a solid pure black background, then remove the black with a remover or check the edges.

Check: real alpha; soft edges do not carry a dark or white fringe; tail fades out cleanly on the left.

---

# Set 2: Disney Christmas Magic

Mood: fairytale theatrical-park Christmas. Rich gold and deep red palette, gold ribbon, velvet bows, tiny gold stars, ornate gilded baubles, snow-dusted evergreen, a generic fairytale castle silhouette, sparkle.

Hard rules (keep in every prompt, repeat in follow-ups): no Disney characters, no logos, no recognisable trademarked shapes (no mouse-ear shapes or Hidden-Mickey motifs, no named castles). The look comes only from generic cues: gold and red, ribbon, stars, sparkle, snow-dusted evergreen, a generic castle silhouette.

Use a separate ChatGPT conversation. Start with the same garland style anchor from "How to run this".

Add this line to the anchor message for this set: "For this set, add a fairytale theatrical-park Christmas mood with rich gold and deep red, but no characters, no logos, no mouse-ear shapes and no named or recognisable real castles."

## D1. Disney-mood garland swag

- Filename: `decor-disney-garland-a.png`
- Used for: across the top of a window.
- Aspect / size: 3:1, e.g. 2400x800.

Prompt:

```
Create a lavish realistic artificial Christmas garland, hanging as a gentle drooping swag between two anchor points, like draped across the top of a window, in a fairytale theatrical-park style. Dense dark green pine lightly dusted with snow, ornate gilded gold baubles and deep red velvet-finish baubles, wide gold satin ribbon woven through in loops, tiny gold stars, gold-painted berries and red berries, and small unlit warm-white mini light bulbs woven through it, clearly visible and well separated. Rich gold and deep red palette. No characters, no logos, no mouse-ear shapes. Photorealistic product-photo quality, soft even lighting, no shadow, no background, no props. Isolated on a fully transparent background, real alpha channel transparency, not a checkerboard pattern, no white background. Very wide format, about 3:1, garland filling the frame edge to edge with no empty margin, as high resolution as you can.
```

Notes / variants: ask for a version with fewer baubles and more ribbon. Check that no bauble or ornament looks like two small circles on a larger one.

Check: real alpha; snow dusting is not creating a white halo or fake white background; bulbs unlit; no round-ears motifs anywhere.

## D2. Disney-mood tree

- Filename: `decor-disney-tree-a.png`
- Used for: standing in a corner of a room scene.
- Aspect / size: 2:3, e.g. 1600x2400.

Prompt:

```
Create a lavish realistic decorated artificial Christmas tree in a fairytale theatrical-park style, full tree from the star topper down to a dark trunk base and a gold-trimmed round stand, front view, perfectly upright. Dense dark green branches lightly dusted with snow, ornate gilded gold baubles and deep red velvet baubles, wide gold ribbon cascading in loops from top to bottom, tiny gold stars hanging among the branches, large red velvet bows, a single unlit string of small warm-white mini light bulbs on thin wire with each bulb clearly visible and well separated, and a large ornate gold star topper. Rich gold and deep red palette. No characters, no logos, no mouse-ear shapes, no gifts, no tree skirt. Photorealistic product-photo quality, soft even lighting, no shadow, no background, no props. Isolated on a fully transparent background, real alpha channel transparency, not a checkerboard pattern, no white background. Portrait format, 2:3, whole tree visible with no empty margin, as high resolution as you can.
```

Notes / variants: ask for an all-gold-and-red-only version (no other colours) and a version with a taller, more ornate topper.

Check: real alpha; whole tree and stand visible; bulbs unlit and separated; ornaments checked for forbidden shapes.

## D3. Disney-mood wreath

- Filename: `decor-disney-wreath-a.png`
- Used for: hung on a window or wall.
- Aspect / size: 1:1, e.g. 2048x2048.

Prompt:

```
Create a lavish realistic artificial Christmas wreath in a fairytale theatrical-park style, perfectly round, front-facing, with a large deep red velvet bow with long gold ribbon tails at the bottom. Dense dark green pine lightly dusted with snow, ornate gilded gold baubles, tiny gold stars, gold-painted pinecones, red berries, and a thin ring of small unlit warm-white mini light bulbs woven through it, clearly visible and well separated. Rich gold and deep red palette. No characters, no logos, no mouse-ear shapes, no hanging loop. Photorealistic product-photo quality, soft even lighting, no shadow, no background, no props. Isolated on a fully transparent background, real alpha channel transparency, not a checkerboard pattern, no white background. Square format, 1:1, wreath filling the frame with no empty margin, as high resolution as you can.
```

Notes / variants: ask for a bow with shorter tails if they get cropped.

Check: real alpha; centre hole transparent; ribbon tails not cropped; no forbidden shapes (watch for a bow flanked by two round shapes).

## D4. Gold bow cluster

- Filename: `decor-disney-bows-a.png`
- Used for: pinned to a mantel, garland or window corner.
- Aspect / size: 2:1, e.g. 2000x1000.

Prompt:

```
Create a realistic cluster of Christmas bows in a fairytale theatrical-park style: one large deep red velvet bow in the centre, with a gold satin bow on each side, long flowing gold ribbon tails curling down and outward, a few tiny gold stars and a small sprig of snow-dusted evergreen tucked in. Rich gold and deep red palette. No characters, no logos, no mouse-ear shapes. Photorealistic product-photo quality, soft even lighting, no shadow, no background, no props. Isolated on a fully transparent background, real alpha channel transparency, not a checkerboard pattern, no white background. Wide format, 2:1, cluster filling the frame with no empty margin, as high resolution as you can.
```

Notes / variants: ask for an all-gold version, and a single large bow variant.

Check: real alpha; thin ribbon tails keep clean edges; the bows do not form a round-ears silhouette (two circles above one bigger circle). If it does, regenerate with "bows in a horizontal row".

## D5. Castle-silhouette ornament

- Filename: `decor-disney-castle-ornament-a.png`
- Used for: hanging ornament or shelf piece.
- Aspect / size: 1:1, e.g. 1600x1600.

Prompt:

```
Create a realistic Christmas tree ornament: a polished round gold glass bauble with a cutout silhouette of a generic fairytale castle with several slender towers and pointed spires, backlit look inside the bauble in warm gold, tiny gold stars around it, and a small gold cap with a thin gold ribbon loop and a small deep red velvet bow at the top. The castle is a generic invented fairytale castle, not based on any real castle or park. Rich gold and deep red palette. No characters, no logos, no text, no mouse-ear shapes. Photorealistic product-photo quality, soft even lighting, no shadow, no background, no props, ornament centred. Isolated on a fully transparent background, real alpha channel transparency, not a checkerboard pattern, no white background. Square format, 1:1, ornament filling the frame, as high resolution as you can.
```

Notes / variants: ask for a flat standing silhouette in gold filigree (no bauble) as a second variant. Ask for several different castle silhouettes and choose the least recognisable.

Check: real alpha; the castle looks generic (no resemblance to a named castle or park icon; avoid a central tall spire with a distinctive tiered fan of turrets); no text or logo; the bauble reflections do not show a hidden mouse-ear shape.

## D6. Fairy / pixie-dust trail

- Filename: `decor-disney-pixie-trail-a.png`
- Used for: trail behind a fairy light or floating across a scene.
- Aspect / size: 4:1, e.g. 2000x500.

Prompt:

```
Create a horizontal trail of pixie dust in a fairytale theatrical-park style: soft gold four-pointed stars, tiny round glints and a few small deep red sparkles of different sizes scattered along a gently curving horizontal line, larger and denser on the right end, fading to tiny and sparse on the left end. Warm gold with white-hot cores and a hint of deep red accents. Clean crisp shapes, no smoke, no clouds, no characters, no logos, no wand, no props. Isolated on a fully transparent background, real alpha channel transparency, not a checkerboard pattern, no white background, no shadow. Very wide format, 4:1, as high resolution as you can.
```

Notes / variants: ask for an all-gold version and a version with a tighter curve. If alpha comes out fake, ask for the same on a solid pure black background and remove it.

Check: real alpha; no dark fringe; fades out cleanly; no star clusters that read as a character shape.

---

## Responsibility note (Disney set)

The Disney set is deliberately built only from generic cues. The generator may still produce shapes that read as trademarked (mouse-ear silhouettes, a specific castle, character-like figures, logo-like text or marks). The user is responsible for checking every output in this set against the hard rules before it goes into the app, and for discarding or regenerating anything that fails. Nothing here is a legal clearance.

## Final per-file checklist

1. Opens with real transparency (not a painted checkerboard), no halo, `hasAlpha: yes`.
2. Single isolated piece, cropped tight, no shadow, no props.
3. Light-bearing assets: bulbs unlit, visible, well separated, no baked glow.
4. Aspect ratio and size as listed; paired assets (9, 10) line up between frames.
5. Named per the convention; winner is `-a`.
6. Disney set: no characters, logos, mouse-ear shapes, or recognisable castle.

---

# Sheet mode (fewer credits): 3 images instead of 17

Paste the style anchor (the garland prompt wording) first in a fresh conversation, then one sheet prompt per image. Ask for 1536x1024 landscape. Pieces must be far apart with wide empty gaps so they can be cropped. If the result has a painted checkerboard or white background, re-ask once for "a flat solid pure magenta (#FF00FF) background, nothing else" and send that image instead.

## Sheet A: classic decor

```text
A single image laid out as a product contact sheet of separate Christmas decorations, photorealistic product-photo quality, soft even lighting, no shadows, isolated on a fully transparent background with a real alpha channel (not a checkerboard pattern, no white background). Each item is completely separate with wide empty space around it, nothing overlapping or touching, no text, no labels. All lights and bulbs are UNLIT. Layout:
Top row, full width: a straight horizontal mantel garland of dense dark green pine with red and green glass baubles, red berries and small unlit multicolor mini light bulbs, very wide (about 4:1).
Middle row, left to right: a drooping window-corner swag of the same pine, baubles and berries (about 2:1); an unlit warm string-lights strand drooping in a swag on thin dark wire with well separated bulbs (about 2:1).
Bottom row, left to right: a round wreath with a red bow; three Christmas stockings hanging together from one rail; three unlit pillar candles with holly; a decorated Christmas tree with an unlit light string and a star topper, tall, with trunk and stand.
```

## Sheet B: characters and vignettes

```text
A single image laid out as a contact sheet of separate props for a cozy Christmas scene, photorealistic product-photo quality, soft even lighting, no shadows, isolated on a fully transparent background with a real alpha channel (not a checkerboard pattern, no white background). Every item is completely separate with wide empty space around it, nothing overlapping or touching, no text, no labels. Layout:
Top row, two items side by side, identical plate, identical camera angle and identical size: (left) a round holiday plate piled with 7 Christmas cookies including a gingerbread man, a star, a snowflake, a tree and a candy cane, plus one plain chocolate chip cookie on the right edge of the plate; (right) the exact same plate with the exact same cookies in the exact same positions, but with only the chocolate chip cookie missing, leaving a clean empty gap on the plate where it was.
Second row, two items side by side with the same sleeve and glove style: a Santa-style red velvet sleeve with white fur cuff and white glove, hand reaching to the right, palm down in a grabbing pose, side view, long (about 3:1); the same sleeve with the glove closed, holding one round chocolate chip cookie.
Third row: two tiny fairy lights, the same fairy twice, one with wings up and one with wings down: a tiny girl fairy seen from the front with a pale dress, small pointed translucent wings, a soft warm glow around her and a tiny star-tipped wand, simple small design that reads clearly at very small size.
Bottom row, full width: a thin horizontal strip of soft gold star-shaped sparkles scattered along a line (about 4:1).
```

## Sheet C: Disney Christmas Magic (park-inspired, no protected IP)

Everything Disney-specific here comes from the park look (Main Street Victorian, gold and royal blue, pixie-dust sparkle), not from Disney's own characters, logos or castles. Those are trademarked, and the generator will usually refuse or mangle them anyway.

```text
A single image laid out as a contact sheet of separate Christmas decorations in the style of a magical Victorian theme-park Main Street at Christmas: rich gold, deep red and royal blue palette, ornate gilded details, pixie-dust sparkle, photorealistic product-photo quality, soft even lighting, no shadows, isolated on a fully transparent background with a real alpha channel (not a checkerboard pattern, no white background). No characters, no logos, no text, no mouse-ear shapes, no named or recognisable real castles. Each item is completely separate with wide empty space around it, nothing overlapping or touching. All lights and bulbs are UNLIT. Layout:
Top row, full width: a lavish Victorian-style garland swag of snow-dusted dark green pine with ornate gilded gold baubles, deep red velvet baubles, royal blue baubles, wide gold satin ribbon loops, gold filigree and tiny unlit warm-white mini bulbs (about 3:1).
Middle row, left to right: a tall Victorian-style Christmas tree with gold and royal blue baubles, red velvet bows, gold ribbon loops, an unlit light string and an ornate gold star topper; a round wreath of pine with a large red velvet bow, gold ribbon tails and small gold bells.
Bottom row, left to right: an ornate wrought-iron Victorian street lamp wrapped in pine garland with a red bow, lamp unlit; a polished round gold glass bauble with a cutout silhouette of a generic invented fairytale castle with slender towers and a gold pennant; a bundle of three round gold and royal blue baubles with a gold bow; a thin horizontal strip of gold sparkles and pixie dust (about 4:1).
```

## Sheet C (real Disney variant, experimental)

Try this one if the park-inspired Sheet C looks too generic. The generator may refuse or soften it. Disney's characters and castle are trademarked, so keep results to personal use unless you have a licence.

```text
A single image laid out as a contact sheet of separate Disney Parks Christmas decorations in the style of Main Street, U.S.A. at Christmas: rich gold, deep red and royal blue palette, ornate Victorian details, pixie-dust sparkle, photorealistic product-photo quality, soft even lighting, no shadows, isolated on a fully transparent background with a real alpha channel (not a checkerboard pattern, no white background). Each item is completely separate with wide empty space around it, nothing overlapping or touching. All lights and bulbs are UNLIT. Layout:
Top row, full width: a lavish garland swag of snow-dusted pine with gold and red baubles, gold satin ribbon loops, and several Mickey Mouse head-shaped gold and red ornaments among the baubles (about 3:1).
Middle row, left to right: a tall Christmas tree with Mickey-ear ornaments, gold ribbon loops, red velvet bows, an unlit light string and a gold star topper; a round wreath of pine with a large red velvet bow, gold bells and a few Mickey-ear ornaments.
Bottom row, left to right: an ornate Victorian Main Street lamp post wrapped in garland with a red bow, lamp unlit; a polished round gold bauble with a cutout silhouette of Cinderella Castle; a bundle of red, gold and royal blue baubles, one in a Mickey-ear shape, with a gold bow; a thin horizontal strip of gold sparkles and pixie dust (about 4:1).
```

## Single stockings (replaces the joined row from Sheet A)

```text
A single image laid out as a contact sheet of 4 separate Christmas stockings, photorealistic product-photo quality, soft even lighting, no shadows, isolated on a fully transparent background with a real alpha channel (not a checkerboard pattern, no white background). Each stocking is completely separate with very wide empty space around it, nothing overlapping or touching, no rail, no hooks, no text. Each hangs straight down from a short loop of ribbon at the top, front view, same size: (1) deep red velvet with a white fur cuff and a gold snowflake; (2) deep green velvet with a white fur cuff and a gold snowflake; (3) red and white striped knit with a white fur cuff; (4) cream knit with a red fur cuff and a small green holly sprig. Arranged in a single row, about 4:1.
```

## Disney Christmas Magic stockings (park-inspired, no protected IP)

```text
A single image laid out as a contact sheet of 5 separate Christmas stockings in the style of a magical Victorian theme-park Main Street at Christmas, photorealistic product-photo quality, soft even lighting, no shadows, isolated on a fully transparent background with a real alpha channel (not a checkerboard pattern, no white background). Each stocking is completely separate with very wide empty space around it, so that there is clear transparent space between every stocking and nothing overlaps or touches. No rail, no hooks, no text, no characters, no logos, no mouse-ear or circle-trio shapes, no named or recognisable real castles. Each hangs straight down from a short loop of ribbon at the top, front view, all the same size, arranged in a single row. The five designs, all different:
(1) royal blue velvet with a gold fur cuff and a gold silhouette of a generic invented fairytale castle with slender towers;
(2) deep red velvet with a white fur cuff and a gold swirl of pixie-dust sparkles and tiny stars;
(3) gold brocade with ornate Victorian filigree and a deep red velvet cuff;
(4) deep green velvet with a white fur cuff and an embroidered gold carousel horse;
(5) cream velvet with a royal blue fur cuff and an embroidered gold hot-air-balloon-shaped ornament with tiny stars.
```

Crop plan: send each finished sheet back and the pieces are cut out by position, named per the convention above, with transparency checked.
