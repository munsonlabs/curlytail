<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { DragHandle } from '../../../drag'
import { fillLabel, useLabels } from '../../../../composables/useLabels'
import { useDrawnSide } from '../../../../composables/useDrawnSide'
import { isRightToLeft } from '../../../../utils/direction'
import type { DockGroupView, OpenDockGroup } from '../../../../types/docks'
import type { DockSideProps } from './scripts/DockSide.types'

const props = defineProps<DockSideProps>()
const labels = useLabels()
// Named as it's seen: the start side is on the left, and right to left on the right.
const seenSide = useDrawnSide(() => props.side)
const docks = reactive(props.docks)
const isOpen = (group: DockGroupView): group is OpenDockGroup => !!group.active
const groups = computed(() => docks.groupsOn(props.side).filter(isOpen))
// Weights are shares among the groups showing that stretch, scaled so they add up to how many there
// are: flex-grow under 1 in all would leave space empty, so a group alone always fills the side.
const stretchWeights = computed(() => {
  const stretching = groups.value.filter((group) => !group.active.fit)
  const total = stretching.reduce((sum, group) => sum + docks.groupWeight(group), 0)
  return new Map(stretching.map((group) => [group, (docks.groupWeight(group) * stretching.length) / (total || 1)]))
})
const flex = (group: OpenDockGroup) => (group.active.fit ? '0 1 auto' : `${stretchWeights.value.get(group)} 1 0`)
/** The smallest a group is made by dragging a gap, in px. */
const MIN = 120

const splits = (i: number) => i > 0 && !groups.value[i].active.fit && !groups.value[i - 1].active.fit
const wrappers = ref<HTMLElement[]>([])
function share(i: number, before: number, after: number, height: number) {
  const [a, b] = [groups.value[i - 1], groups.value[i]]
  const total = before + after
  const top = Math.min(total - MIN, Math.max(MIN, height))
  const weights = docks.groupWeight(a) + docks.groupWeight(b)
  docks.setGroupWeights({ [a.ids[0]]: (weights * top) / total, [b.ids[0]]: (weights * (total - top)) / total })
}
const heights = (i: number) => [wrappers.value[i - 1], wrappers.value[i]].map((wrapper) => wrapper.getBoundingClientRect().height)
/** The pair's heights as a drag of the gap above group `i` starts. */
let splitFrom: number[] = []
const startSplit = (i: number) => (splitFrom = heights(i))
const shareBy = (i: number, [before, after]: number[], dy: number) => share(i, before, after, before + dy)
/** How much of the two groups' height either side of the gap above group `i` the one above has, in percent. */
function shareAbove(i: number) {
  const [above, below] = [docks.groupWeight(groups.value[i - 1]), docks.groupWeight(groups.value[i])]
  return (above / (above + below)) * 100
}
const resetSplit = (i: number) => docks.setGroupWeights({ [groups.value[i - 1].ids[0]]: null, [groups.value[i].ids[0]]: null })

const column = ref<HTMLElement>()
/** Which way along x widens the side: away from its edge, flipped right to left, where the start side is drawn on the right. */
const grow = () => ((props.side === 'end') !== isRightToLeft(column.value) ? -1 : 1)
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
        v-if="splits(i)"
        v-slot="{ lit }"
        axis="y"
        :step="16"
        :label="splitLabel(i)"
        :value="shareAbove(i)"
        :title="labels.dockResizeGroupsHint"
        data-slot="split"
        :class="['dock-side-split', ui?.split]"
        @start="startSplit(i)"
        @move="({ dy }) => shareBy(i, splitFrom, dy)"
        @nudge="(dy) => shareBy(i, heights(i), dy)"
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
