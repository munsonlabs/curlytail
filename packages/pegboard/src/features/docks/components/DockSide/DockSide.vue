<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import DragHandle from '../../../drag/components/DragHandle/DragHandle.vue'
import { fillLabel, useLabels } from '../../../../composables/useLabels'
import { useDrawnSide } from '../../../../composables/useDrawnSide'
import { isRightToLeft, sideAsDrawn } from '../../../../utils/direction'
import { remPx } from '../../../../utils/remPx'
import type { DockGroupView, OpenDockGroup } from '../../../../types/docks'
import type { DockSideProps } from './scripts/DockSide.types'

const props = defineProps<DockSideProps>()
const labels = useLabels()
// Named as it's seen: the start side is on the left, and right to left on the right.
const seenSide = useDrawnSide(() => props.side)
const docks = reactive(props.docks)
const isOpen = (group: DockGroupView): group is OpenDockGroup => !!group.active
const groups = computed(() => docks.groupsOn(props.side).filter(isOpen))
// Only as tall as what's in it: a `fit` panel's group, until the gap beside it is dragged.
const fits = (group: OpenDockGroup) => !!group.active.fit && !docks.groupSized(group)
// Weights are shares among the groups showing that stretch, scaled so they add up to how many there
// are: flex-grow under 1 in all would leave space empty, so a group alone always fills the side.
const stretchWeights = computed(() => {
  const stretching = groups.value.filter((group) => !fits(group))
  const total = stretching.reduce((sum, group) => sum + docks.groupWeight(group), 0)
  return new Map(stretching.map((group) => [group, (docks.groupWeight(group) * stretching.length) / (total || 1)]))
})
const flex = (group: OpenDockGroup) => (fits(group) ? '0 1 auto' : `${stretchWeights.value.get(group)} 1 0`)
/** The smallest a group is made by dragging a gap, as `.dock-side-group`'s `min-height`: 7.5rem. */
const minHeight = () => 7.5 * remPx()

const wrappers = ref<HTMLElement[]>([])
const heightOf = (element: HTMLElement) => element.getBoundingClientRect().height
/** The side's height inside it, less the gaps between its groups. */
function sideRoom() {
  const style = getComputedStyle(column.value!)
  const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
  return column.value!.clientHeight - padding - parseFloat(style.rowGap) * (groups.value.length - 1)
}
/** What's drawn as a drag of the gap above group `i` starts: each group's height, and the room the two either side of it share. */
function measureSplit(i: number) {
  const heights = groups.value.map((_, at) => heightOf(wrappers.value[at]!))
  const others = heights.reduce((sum, height, at) => (at === i - 1 || at === i ? sum : sum + height), 0)
  return { heights, room: sideRoom() - others }
}
let splitFrom = { heights: [] as number[], room: 0 }
const startSplit = (i: number) => (splitFrom = measureSplit(i))
/**
 * Moves the gap above group `i` `dy` px from where it started. Every group that stretches from then on, a `fit` one
 * either side of the gap too, is weighed by the height it's to be drawn at, the others keeping theirs, so whatever
 * weights it had, the gap lands under the pointer.
 */
function moveSplit(i: number, dy: number) {
  const { heights, room } = splitFrom
  // A `fit` group already shorter than the smallest stays as it is rather than jumping up to it.
  const floor = (height: number) => Math.min(minHeight(), height)
  const above = Math.min(room - floor(heights[i]!), Math.max(floor(heights[i - 1]!), heights[i - 1]! + dy))
  const drawn = heights.map((height, at) => (at === i - 1 ? above : at === i ? room - above : height))
  const stretching = groups.value.flatMap((group, at) => (at === i - 1 || at === i || !fits(group) ? [{ group, height: drawn[at]! }] : []))
  const total = stretching.reduce((sum, { height }) => sum + height, 0)
  docks.setGroupWeights(Object.fromEntries(stretching.map(({ group, height }) => [group.ids[0], (height * stretching.length) / total])))
}
function nudge(i: number, dy: number) {
  startSplit(i)
  moveSplit(i, dy)
}
/** How much of the two groups' height either side of the gap above group `i` the one above has, in percent. */
function shareAbove(i: number) {
  const [above, below] = [docks.groupWeight(groups.value[i - 1]), docks.groupWeight(groups.value[i])]
  return (above / (above + below)) * 100
}
const resetSplit = (i: number) => docks.setGroupWeights({ [groups.value[i - 1].ids[0]]: null, [groups.value[i].ids[0]]: null })

const column = ref<HTMLElement>()
/** Which way along x widens the side: away from its edge, flipped right to left, where the start side is drawn on the right. */
const grow = () => (sideAsDrawn(props.side, isRightToLeft(column.value)) === 'right' ? -1 : 1)
const width = () => column.value?.getBoundingClientRect().width ?? 0
/** The side's width as a drag of its edge starts. */
let resizeFrom = 0
function startResize() {
  resizeFrom = width()
  docks.resizingSide = props.side
}
const nameOf = (group: OpenDockGroup) => group.active.label ?? group.active.id
const splitLabel = (i: number) => fillLabel(labels.value.dockResizeGroups, { above: nameOf(groups.value[i - 1]), below: nameOf(groups.value[i]) })
</script>

<template>
  <div v-if="!docks.sheet" ref="column" data-slot="root" class="dock-side" :data-dock-side="side" :style="{ width: docks.sideWidth(side) }">
    <div
      v-for="(group, i) in groups"
      :key="group.ids.join()"
      ref="wrappers"
      data-slot="group"
      :class="['dock-side-group', ui?.group]"
      :data-dock-group="`${side}:${group.index}`"
      :data-fit="group.active.fit || undefined"
      :style="{ flex: flex(group) }"
    >
      <slot name="group" :group="group" :side="side" />
      <DragHandle
        v-if="i > 0"
        v-slot="{ lit }"
        axis="y"
        :step="16"
        :label="splitLabel(i)"
        :value="shareAbove(i)"
        :title="labels.dockResizeGroupsHint"
        data-slot="split"
        :class="['dock-side-split', ui?.split]"
        @start="startSplit(i)"
        @move="({ dy }) => moveSplit(i, dy)"
        @nudge="(dy) => nudge(i, dy)"
        @dblclick="resetSplit(i)"
      >
        <span data-slot="splitLine" :class="['dock-side-split-line', ui?.splitLine]" :data-lit="lit || undefined" />
      </DragHandle>
    </div>
    <DragHandle
      v-if="groups.length"
      v-slot="{ lit }"
      axis="x"
      :step="16"
      :label="fillLabel(labels.dockResizeSide, { side: labels[seenSide] })"
      :value="parseFloat(docks.sideWidth(side))"
      :min="14"
      :max="40"
      :title="labels.dockResizeSideHint"
      data-slot="edge"
      :class="['dock-side-edge', ui?.edge]"
      @start="startResize"
      @move="({ dx }) => docks.resizeSide(side, resizeFrom + dx * grow())"
      @end="docks.resizingSide = undefined"
      @nudge="(dx) => docks.resizeSide(side, width() + dx * grow())"
      @dblclick="docks.resizeSide(side, null)"
    >
      <span data-slot="edgeLine" :class="['dock-side-edge-line', ui?.edgeLine]" :data-lit="lit || undefined" />
    </DragHandle>
  </div>
</template>

<style scoped src="./styles/DockSide.css"></style>
