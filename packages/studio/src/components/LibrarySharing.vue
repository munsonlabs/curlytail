<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseButton, BaseFormField, BaseInput, BaseSelect, BaseSwitch, Card, LoadError, useAction, useNotify } from '@curlytail/pegboard'
import { useHost } from '@curlytail/editor/host'
import type { LibrarySharing, Role, Share } from '@curlytail/sdk/api'
import { ROLE_ITEMS, withShare, withoutShare } from './sharing'

// Who a library is shared with, each at a role in it, for its publishers: each change saved as it's made.
const props = defineProps<{ library: string }>()
const host = useHost()
const notify = useNotify()

const access = ref<LibrarySharing>()
const problem = ref('')
async function read() {
  try {
    access.value = await host.client.sharing(props.library)
    problem.value = ''
  } catch (error) {
    problem.value = (error as Error).message
  }
}
void read()

// What the server kept is drawn; one refused is said, and the list is as it was. The person's own role may have changed.
const save = useAction(async (next: LibrarySharing) => {
  try {
    access.value = await host.client.saveSharing(props.library, next)
    await host.refreshLibraries()
    return true
  } catch (error) {
    notify.failed(error, 'The sharing wasn’t saved')
    return false
  }
})

const shares = computed(() => access.value?.shares ?? [])
const everyone = computed({
  get: () => !!access.value?.everyone,
  set: (on) => void save.run({ ...access.value!, everyone: on }),
})
const setRole = (share: Share, role: Role) => void save.run(withShare(access.value!, { who: share.who, role }))
const remove = (share: Share) => void save.run(withoutShare(access.value!, share.who))

const who = ref('')
const role = ref<Role>('editor')
async function add() {
  if (!who.value.trim()) return
  if (await save.run(withShare(access.value!, { who: who.value, role: role.value }))) who.value = ''
}
</script>

<template>
  <Card
    title="Sharing"
    description="Who sees this library, and what each can do in it: a viewer looks, an editor changes drafts, a publisher publishes, makes live and deletes. The studio’s admins see every library."
    icon="i-lucide-users"
    variant="raised"
  >
    <LoadError v-if="problem" icon="i-lucide-server-off" title="Who it’s shared with couldn’t be read" :description="problem" :retry="read" />
    <div v-else-if="access" class="library-sharing">
      <BaseSwitch
        v-model="everyone"
        label="Everyone in the studio"
        description="Each at the role they have across the studio."
        :disabled="save.running"
      />
      <ul class="library-sharing-list" aria-label="Shared with">
        <li v-for="share in shares" :key="share.who" class="library-sharing-row">
          <span class="library-sharing-who">{{ share.who }}</span>
          <BaseSelect
            :model-value="share.role"
            :items="ROLE_ITEMS"
            size="sm"
            :aria-label="`${share.who}’s role`"
            :disabled="save.running"
            @update:model-value="(picked) => setRole(share, picked as Role)"
          />
          <BaseButton
            icon="i-lucide-x"
            size="sm"
            color="neutral"
            variant="ghost"
            :aria-label="`Stop sharing with ${share.who}`"
            :disabled="save.running"
            @click="remove(share)"
          />
        </li>
      </ul>
      <form class="library-sharing-add" @submit.prevent="add">
        <BaseFormField label="Share with" description="An email, @ and a domain, a group, or a script’s client id." class="library-sharing-new">
          <BaseInput v-model="who" placeholder="sam@example.com" size="sm" />
        </BaseFormField>
        <BaseSelect v-model="role" :items="ROLE_ITEMS" size="sm" aria-label="Their role" />
        <BaseButton type="submit" label="Share" icon="i-lucide-user-plus" size="sm" color="neutral" :loading="save.running" :disabled="!who.trim()" />
      </form>
    </div>
  </Card>
</template>

<style scoped>
.library-sharing {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.library-sharing-list {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.library-sharing-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.library-sharing-who {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.8125rem;
}
.library-sharing-add {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.5rem;
}
.library-sharing-new {
  flex: 1 1 14rem;
}
</style>
