import type { Story } from 'example-bridge'
import { hasArticle } from 'example-kit/article'

// The others with a article page, those in its section first: never itself.
export function relatedTo(story: Story, stories: readonly Story[]): Story[] {
  const others = stories.filter((each) => each.id !== story.id && hasArticle(each))
  return [...others.filter((each) => each.section === story.section), ...others.filter((each) => each.section !== story.section)]
}
