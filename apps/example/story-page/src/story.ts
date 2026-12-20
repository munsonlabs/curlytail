import type { Story } from 'example-bridge'

const hasPage = (story: Story) => story.kind === 'news' || story.kind === 'opinion'

// The others with a page of their own, those in its section first: never itself.
export function relatedTo(story: Story, stories: readonly Story[]): Story[] {
  const others = stories.filter((each) => each.id !== story.id && hasPage(each))
  return [...others.filter((each) => each.section === story.section), ...others.filter((each) => each.section !== story.section)]
}
