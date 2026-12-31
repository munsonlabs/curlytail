// The clips' words for the AI, over the app's: its guide in the clip source's words, and changes to its parts. It gives
// no widgets to make, as its page draws only its parts.
export const clipsAi = {
  guide: {
    bindPath: 'clip.likes',
    truthyPath: 'clip.liked',
    one: 'clip',
    many: 'clips',
    widgetNames: 'a rail, an info strip, a corner extra',
    widgetNameExamples: '"Clip rail", "Clip info"',
  },
  changes: [
    { id: 'share', title: 'A share button', prompt: 'Add a share button to the rail, under the comments', icon: 'i-lucide-share-2' },
    { id: 'maker', title: 'Who made it first', prompt: 'Put who made it above the title, a follow button beside it', icon: 'i-lucide-user' },
    { id: 'sound', title: 'Its sound', prompt: 'Show what plays under it as a line at the foot, with a music icon', icon: 'i-lucide-music' },
  ],
}
