# Manual tests

`npm test` covers the pattern, the geometry and the export. This list is for what needs a browser. Start the app with `npm run dev`.

## Pattern

- [ ] Note the seed and click the arrow next to it. Type the first seed back in: the first pattern returns.
- [ ] Turn the pattern angle all the way around. The dots change smoothly, with no jumps.
- [ ] Set the pattern scale to 0.1. The page stays usable.
- [ ] Switch the fill to a gradient and change its colors, angle and offset.

## Workspace

- [ ] The wheel zooms without scrolling the page.
- [ ] With Pan, drag the artboard and the empty area around it.
- [ ] With Artboard, pull every side and corner, both in and out. The side follows the pointer and the opposite one stays still.
- [ ] Lock the ratio and do it again. Try the width and height sliders too.
- [ ] Pick a preset. The whole artboard comes into view.
- [ ] V, H, Z and R pick the tools, also right after using a slider.
- [ ] Ctrl or ⌘ with 0 fits the artboard, and with 1 shows it at 100%. Ctrl or ⌘ with R still reloads the page.

## Mask

- [ ] Upload an SVG, then drop one anywhere on the page. Each one lands in the middle of the artboard.
- [ ] Move the mask, and resize it by each corner.
- [ ] Try files from different places: Illustrator, Figma, Inkscape and an icon set.
- [ ] Drop something that isn't an SVG. A message says so, and the page stays open.

## Download

- [ ] Download with a gradient, a mask and its outline switched on. The file opens in a browser and in a drawing app, without the red outline.
- [ ] Turn on the background and download again.

## Phone

- [ ] The whole artboard is visible, and each tool works with a finger.
