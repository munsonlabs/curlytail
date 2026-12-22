# @curlytail/pegboard/tour

A guided tour over the real interface: a card beside one element at a time, each step setting up what it points at.
How to use it: [Tour, in depth](https://curlytail-pegboard.pages.dev/#/tour-guide), in the playground.

| File                       | What it is                                                               |
| -------------------------- | ------------------------------------------------------------------------ |
| `index.ts`                 | The entry                                                                |
| `scripts/useGuidedTour.ts` | `useGuidedTour`, the tour as refs and functions, and `tourTarget(name)`  |
| `scripts/whenIdle.ts`      | `whenIdle`: waits until nothing's been pressed, moved, scrolled or typed |
| `components/TourCard/`     | The card: the step, how far through, and Skip, Back and Next             |

Its types are in `src/types/tour.ts`.

## Changing it

- A step's target and `enter` are read each time it's shown, going back as well as on, so a step can point at what
  its `enter` draws.
- `autoStart` waits for the person to be idle with focus in no field or dialog, so it never takes over someone at work.
- The card is a popover that doesn't trap focus or hide the page, so what it points at can still be used. Only its
  own buttons or `finish()` end it.
- Blocked storage (a private window) is no error: an `autoStart` tour then doesn't start, rather than start every visit.
- Its words are `BaseApp`'s labels, and the ring round a step's element is pegboard's stylesheet on `[data-tour-active]`.
