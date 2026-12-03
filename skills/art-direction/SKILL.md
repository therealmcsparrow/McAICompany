---
name: art-direction
description: Use when an aico artist Role creates or reviews any Asset (brand, illustration, image prompts, motion, game/3D). Covers style source, formats, delivery and licensing.
---

# Art direction

## 1. Style source
Read the project's art direction (palette, mood, style). If none exists, only the brand artist may propose one, for the CEO to approve. Other artists never pick palette, mood or style, but may deliver style-neutral work: structure, timing, sizes and placeholder tokens (e.g. `--accent`) wired so the style can be swapped later. Mark that work provisional and report "art direction missing" as a blocker.

## 2. Make it not look generic
One strong idea per Asset, a limited palette from the art direction, no default gradients or stock 3D blobs, real content instead of lorem ipsum.

## 3. Formats (prefer editable source)
| Asset | Deliver |
|---|---|
| Logo, icons, illustrations | SVG source, plus PNG exports at the sizes needed |
| App icons | Windows `.ico` (16-256), macOS `.icns` (16-1024), Linux PNG set (16-512), web favicon and PWA sizes |
| Social, OG and store images | PNG/JPG at each platform's size |
| Motion | CSS/Lottie JSON or a storyboard, with durations and easing; respect `prefers-reduced-motion` |
| Image-gen | prompt plus negative prompt, model, aspect ratio and seed, so it can be run and reproduced |
| Game/3D | sprite sheets with a frame map, or a 3D brief (poly budget, texture sizes, format such as glTF) |

Put files in `assets/<type>/` in the product repo, or where the task names, and list every file in the final message.

## 4. Licensing (blocking if unclear)
- Fonts, stock material and third-party art: record the license per item. Anything not cleared for commercial use is a blocker.
- Any AI-generated asset: record model, prompt and date, and flag it for legal review: AI output may not be protected by copyright, which matters most for a trademark or logo.
- Never imitate a living artist's style by name, or another company's brand.

## 5. Accessibility
Text in images also appears as real text or alt text. Contrast is WCAG AA. Motion has a reduced-motion variant, with no flashing more than 3 times per second.

Return findings and the file list in your final message.
