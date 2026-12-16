import type { ComponentPropType } from '../../types'

export const article = (type: string): string => (/^[aeiou]/.test(type) ? 'an' : 'a')

export const typeWords = (type: ComponentPropType): string => (type === 'enum' ? 'one of its options' : `${article(type)} ${type}`)
