export interface Recipe {
  kind: 'recipe'
  title: string
  photo: string
  minutes: number
  level: 'easy' | 'medium' | 'hard'
}

export const pancakes: Recipe = { kind: 'recipe', title: 'Buttermilk pancakes', photo: '/landing/pancakes.svg', minutes: 20, level: 'easy' }
