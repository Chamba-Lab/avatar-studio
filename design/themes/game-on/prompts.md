# Game on: assets

Console and gamer stickers requested by the community, with an original look (no console brands
or logos: people who want a brand logo can bring it in through "Yours"). Every item is an SVG drawn
as code in the shared style; see `design/style-guide.md`.

| Id             | Method       | Status  | Notes                                                                            |
| -------------- | ------------ | ------- | -------------------------------------------------------------------------------- |
| `controller`   | SVG (Claude) | in repo | White gamepad with bumpers and coloured face buttons; tintable body              |
| `health-bar`   | SVG (Claude) | in repo | Bar with a heart badge, five blocks; adjustable, turns gold then red as it drops |
| `mana-bar`     | SVG (Claude) | in repo | Same bar with a drop badge, blue; adjustable and tintable                        |
| `stamina-bar`  | SVG (Claude) | in repo | Same bar with a bolt badge, gold; adjustable and tintable                        |
| `pixel-heart`  | SVG (Claude) | in repo | "Extra life" pixel-art heart with a one-pixel outline                            |
| `pixel-coin`   | SVG (Claude) | in repo | Pixel-art gold coin, same outline rule                                           |
| `trophy`       | SVG (Claude) | in repo | Gold cup with a star; tintable (silver suggested)                                |
| `arcade-stick` | SVG (Claude) | in repo | Ball-top stick on a base with two buttons; tintable ball                         |
| `neon-ring`    | SVG (Claude) | in repo | Frame: neon green ring with a soft glow and sparkles                             |
| `pixel-ring`   | SVG (Claude) | in repo | Frame: ring of square pixels in three greens                                     |

The three bars share one size and track, so they line up when stacked. Their fill is clipped to
the level people set (see `meter` in `docs/theme-schema.md`).
