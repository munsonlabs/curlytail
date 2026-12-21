import { computed, ref } from 'vue'
import type { ComputedRef, Ref } from 'vue'
import type { Definition, LayoutDefinition, TemplateSide, TemplateUpdate, Templated } from '@curlytail/core'
import { copyFromTemplate, isTokenClash, lookUpdates } from '@curlytail/core/editing'
import { changedTemplate, isTemplatedWidget, templateUpdates } from '@curlytail/editor'
import type { LibraryWorkspace } from '@curlytail/editor/host'
import { type BaseMenuItem, plural, useAction, useNotify, useToaster } from '@curlytail/pegboard'
import type { Client } from '@curlytail/sdk/client'
import { type Overview, changedCount } from './dashboard'
import { takenLook } from './takenLook'

interface Options {
  client: Pick<Client, 'saveDrafts' | 'saveLayouts' | 'saveTheme' | 'saveThemeTemplate'>
  library: string
  workspace: Pick<LibraryWorkspace, 'widgets' | 'layouts' | 'theme'>
  overview: Ref<Overview>
  loaded: ComputedRef<boolean>
  cantEdit: ComputedRef<string | undefined>
}

const nameOf = (item: Templated) => item.name ?? item.id

// What the app's template has changed since the library copied its widgets and layouts and took its look: each updated
// in a click where the library left it as it was, else reviewed. Every save says so, with Undo.
export function useTemplateUpdates({ client, library, workspace, overview, loaded, cantEdit }: Options) {
  const toast = useToaster()
  const notify = useNotify()

  const widgets = computed(() => templateUpdates(loaded.value ? overview.value.drafts : [], workspace.widgets))
  const layouts = computed(() => templateUpdates(loaded.value ? overview.value.layouts : [], workspace.layouts as LayoutDefinition[]))
  const look = computed(() => (loaded.value ? lookUpdates(overview.value.vars, overview.value.lookTemplate, workspace.theme ?? {}) : []))
  const lookClashes = computed(() => look.value.filter(isTokenClash))
  const count = computed(() => changedCount(widgets.value) + changedCount(layouts.value) + (look.value.length ? 1 : 0))

  const updatesOf = (item: Templated) => (isTemplatedWidget(item) ? widgets.value : layouts.value) as ReadonlyMap<string, TemplateUpdate<Templated>>
  const changed = (item: Templated, edited: boolean) => changedTemplate(updatesOf(item), item, edited)

  async function write(part: Partial<Overview>) {
    await Promise.all([
      part.drafts && client.saveDrafts(library, part.drafts),
      part.layouts && client.saveLayouts(library, part.layouts),
      part.vars && client.saveTheme(library, part.vars),
      'lookTemplate' in part && client.saveThemeTemplate(library, part.lookTemplate ?? null),
    ])
    overview.value = { ...overview.value, ...part }
  }

  const reviewOpen = ref(false)
  const lookOpen = ref(false)
  const saving = useAction(async (part: Partial<Overview>, said: string) => {
    const before = Object.fromEntries(Object.keys(part).map((key) => [key, overview.value[key as keyof Overview]])) as Partial<Overview>
    try {
      await write(part)
      reviewOpen.value = false
      lookOpen.value = false
      toast.add({
        title: said,
        icon: 'i-lucide-layout-template',
        actions: [{ label: 'Undo', icon: 'i-lucide-undo-2', onClick: () => void write(before).catch(notify.failed) }],
      })
    } catch (error) {
      notify.failed(error)
    }
  })

  const replacing = (item: Templated, next: Templated): Partial<Overview> =>
    isTemplatedWidget(item)
      ? { drafts: overview.value.drafts.map((each) => (each.id === item.id ? (next as Definition) : each)) }
      : { layouts: overview.value.layouts.map((each) => (each.id === item.id ? (next as LayoutDefinition) : each)) }

  function update(item: Templated) {
    const now = changed(item, false)
    if (now) void saving.run(replacing(item, copyFromTemplate(now)), `Updated ${nameOf(item)} to the template’s`)
  }

  // Kept as it was opened while it closes, though what it reviewed is saved and no longer asks.
  const reviewing = ref<{ item: Templated; now: Templated }>()
  function review(item: Templated) {
    const now = changed(item, true)
    if (!now) return
    reviewing.value = { item, now }
    reviewOpen.value = true
  }
  const saveReviewed = (next: Templated, said: string) => saving.run(replacing(reviewing.value!.item, next), said)

  function takeLook(picks: Readonly<Record<string, TemplateSide>> = {}) {
    const { vars, origin } = takenLook(overview.value.vars, look.value, workspace.theme ?? {}, picks)
    const varsChanged = Object.keys(vars).length !== Object.keys(overview.value.vars).length
    return saving.run({ ...(varsChanged && { vars }), lookTemplate: origin }, 'The look is up to the template’s')
  }
  const updateOrReviewLook = () => (lookClashes.value.length ? (lookOpen.value = true) : void takeLook())

  const itemOf = (item: Templated, found: TemplateUpdate<Templated> | undefined, icon: string, what: string): BaseMenuItem[] => {
    if (!found || found.gone) return []
    const { edited } = found
    return [
      {
        label: nameOf(item),
        description: edited ? `A ${what} you’ve edited: review it` : `A ${what} as it was copied: update it`,
        icon,
        disabled: !edited && !!cantEdit.value,
        onSelect: () => (edited ? review(item) : update(item)),
      },
    ]
  }

  const menu = computed((): BaseMenuItem[][] => {
    const tokens = look.value.length
    const clashes = lookClashes.value.length
    return [
      overview.value.drafts.flatMap((draft) => itemOf(draft, widgets.value.get(draft.id), 'i-lucide-shapes', 'widget')),
      overview.value.layouts.flatMap((layout) => itemOf(layout, layouts.value.get(layout.id), 'i-lucide-layout-panel-left', 'layout')),
      tokens
        ? [
            {
              label: 'The look',
              description: `${plural(tokens, 'token')} changed${clashes ? `, ${clashes} you set: review them` : ': update it'}`,
              icon: 'i-lucide-palette',
              disabled: !clashes && !!cantEdit.value,
              onSelect: updateOrReviewLook,
            },
          ]
        : [],
      cantEdit.value ? [{ type: 'label' as const, label: cantEdit.value }] : [],
    ].filter((group) => group.length)
  })

  return { widgets, layouts, look, count, menu, changed, update, review, reviewing, reviewOpen, saveReviewed, lookOpen, takeLook, saving }
}
