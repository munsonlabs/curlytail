import type { Block } from '../types'
import { checkedBlock } from './checkedBlock'

export const defineBlock = <B extends Block>(block: B): B => checkedBlock(block) as B
