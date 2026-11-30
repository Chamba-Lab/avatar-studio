# Spartan: asset prompts (Halo fan art)

A Halo-inspired fan theme requested by the community. It is not in `src/themes/` yet: it is added
once the art below is generated and reviewed. See `design/style-guide.md` for the shared rules.

## Rules for this theme (Microsoft's Game Content Usage Rules)

Halo belongs to Microsoft. Fan art of it is allowed under Microsoft's
[Game Content Usage Rules](https://www.xbox.com/en-US/developers/rules) only if all of this holds:

- **Free and non-commercial**: no sales, paywall or ads in Avatar Studio.
- **Drawn or generated, never ripped**: no assets extracted from the games, screenshots or
  official renders as stickers.
- **No logos or names as branding**: no Halo or Xbox logo, no "Halo" in the theme name (it is
  called "Spartan"), nothing suggesting Microsoft made or endorses it.
- **The notice**, in `LICENSE-ASSETS.md` and the README when the theme ships:

  > Halo © Microsoft Corporation. The Spartan theme of Avatar Studio was created under Microsoft's
  > "Game Content Usage Rules" using assets from Halo, and it is not endorsed by or affiliated with
  > Microsoft. https://www.xbox.com/en-US/developers/rules

- These assets are **not** covered by Chamba Lab's reservation of rights, and Microsoft can revoke
  the permission at any time: if it does, the theme is removed.

## Items

| Id               | Method       | Status | Notes                                                      |
| ---------------- | ------------ | ------ | ---------------------------------------------------------- |
| `spartan-helmet` | Generate     | done   | Green armoured helmet with the gold visor, front view      |
| `energy-sword`   | Generate     | done   | Twin-prong plasma blade, glowing blue                      |
| `plasma-grenade` | Generate     | done   | Glowing blue sphere with its small prongs                  |
| `ring-world`     | Generate     | done   | Small ring-shaped world in space, seen at an angle         |
| `shield-ring`    | SVG (Claude) | done   | Frame: hexagonal energy shield along the circle, blue-cyan |
| `hud-ring`       | SVG (Claude) | done   | Frame: shield bar, motion tracker and corner brackets      |

Attach `home/brand/discord/avatar-christmas-1024.png` as the style reference to every prompt.
Each prompt asks for 4 variations; pick one per item and save it with its id as the file name.

## spartan-helmet

```
Generate 4 different variations (separate images).
A single sticker of a futuristic armoured soldier helmet, front three-quarter view: olive green armour (#5B6B2F, shade #3E4A20) with a large reflective gold-orange visor (#F9A825 to #E07B00 in two flat bands, one white highlight streak). Chunky, rounded, slightly chibi proportions, cute and confident, matching the attached reference style.
Style: bold uniform black outlines (#111111) with rounded ends, flat colours with a single soft shade, no gradients, no textures, no 3D rendering. No text, no letters, no logos, no emblems, no numbers.
Composition: one object centred, filling about 80% of a square 1024x1024 canvas.
Background: fully transparent. If transparency is not possible, a solid flat magenta #FF00FF background with nothing else on it, no shadow.
Avoid: realistic or photographic rendering, gritty detail, battle damage, any visible person or face.
```

## energy-sword

```
Generate 4 different variations (separate images).
A single sticker of a sci-fi energy sword: a short dark grey hilt (#3A3542) held horizontally, with two long curved plasma blades that split forward like a tuning fork, glowing cyan-blue (#4FC3F7 core #E1F5FE, outer #1E88E5), drawn as flat shapes with a soft halo shape around the blades. Slight diagonal angle, energetic but cute.
Style: bold uniform black outlines (#111111) with rounded ends, flat colours with a single soft shade, no gradients, no textures, no 3D. No text, no letters, no logos.
Composition: one object centred, filling about 80% of a square 1024x1024 canvas.
Background: fully transparent. If transparency is not possible, a solid flat magenta #FF00FF background, no shadow.
Avoid: hands or characters holding it, realistic metal, blood, sparks covering the shape.
```

## plasma-grenade

```
Generate 4 different variations (separate images).
A single sticker of a glowing sci-fi plasma grenade: a round translucent-looking sphere in electric blue (#42A5F5, shade #1E6FD0, inner glow #E1F5FE drawn as flat shapes) held in a dark grey cage (#3A3542) with three short curved prongs on top. Cute, slightly chubby proportions.
Style: bold uniform black outlines (#111111) with rounded ends, flat colours with a single soft shade, no gradients, no textures, no 3D. No text, no letters, no logos.
Composition: one object centred, filling about 80% of a square 1024x1024 canvas.
Background: fully transparent. If transparency is not possible, a solid flat magenta #FF00FF background, no shadow.
Avoid: explosions, smoke, hands.
```

## ring-world

```
Generate 4 different variations (separate images).
A single sticker of a small ring-shaped world floating in space, seen at a three-quarter angle: a thin band whose inner surface shows green land (#43A047), blue ocean (#42A5F5) and white clouds (#FCF6E8), and whose outer surface is grey metal (#8A8396, shade #5A5466). Two or three tiny four-point stars around it.
Style: bold uniform black outlines (#111111) with rounded ends, flat colours with a single soft shade, no gradients, no textures, no 3D. No text, no letters, no logos.
Composition: one object centred, filling about 80% of a square 1024x1024 canvas.
Background: fully transparent. If transparency is not possible, a solid flat magenta #FF00FF background, no shadow.
Avoid: a full starry sky, planets, spaceships, any lettering.
```

## After generating

Follow "After generating" in the style guide (cut-out, WebP ≤ 300 KB, longest side 1024). Then
Claude adds `src/themes/spartan/` with the two SVG frames, the notice above and the credits.
