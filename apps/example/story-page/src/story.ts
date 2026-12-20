import type { Story } from 'example-bridge'
import { hasStoryPage } from 'example-kit/story-page'

// The others with a story page, those in its section first: never itself.
export function relatedTo(story: Story, stories: readonly Story[]): Story[] {
  const others = stories.filter((each) => each.id !== story.id && hasStoryPage(each))
  return [...others.filter((each) => each.section === story.section), ...others.filter((each) => each.section !== story.section)]
}
