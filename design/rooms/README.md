# The Rooms page: one finished room

The sample of brief 39. The owner judges the look here before the rest of the page is drawn. It isn't part of the board,
nothing links to it, and its data is made up.

| File | What it is |
| --- | --- |
| `sample.html` | The page to open: one file that asks the network for nothing, with the sheets inside |
| `sample.template.html` | Its source, without the sheets and the frame table |
| `shots/` | The room by day and by night, empty and with the builder working, at 1280 x 800 and 390 x 844 (2.625 device pixels to one CSS pixel, as on a phone) |

## What to try

- **Day** and **Night** swap the sheet. The page opens in the device's own theme.
- **Builder** sends the figure out (Away), to the cabinet (Working) or to sleep (Asleep). A change on the way turns it
  round.
- **29 rooms** repeats the room, with a builder in 14 of them. The line at the bottom gives the frame rate, and the
  slowest half second while a finger moved the map.
- With reduced motion set on the device, the figure is placed without a walk and nothing moves.

## Building it again

```bash
npm run bake:rooms                    # the grids of web/vendor/sprites and web/src/rooms/art/ into the two sheets and the frame table
node scripts/build-rooms-sample.mjs   # the sheets and the template into sample.html
```

`npm run bake:rooms` doesn't touch the sample, so this page stays as it was judged when later rooms are drawn.
