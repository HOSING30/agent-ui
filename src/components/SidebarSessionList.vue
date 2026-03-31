<script setup lang="ts">
import { h, ref } from 'vue'
import type { DropdownOption } from 'naive-ui'
import { NButton, NDropdown, NIcon, NModal, NTooltip } from 'naive-ui'
import {
  FileTrayFullOutline,
  EllipsisHorizontal,
  PinOutline,
  RemoveCircleOutline,
  TrashOutline,
} from '@vicons/ionicons5'
import type { SidebarSessionItem } from './sidebar.types'

const props = defineProps<{
  title?: string
  sessions: SidebarSessionItem[]
  activeSessionId?: string
  collapsed?: boolean
}>()

const emit = defineEmits<{
  select: [id: string]
  more: []
  pin: [id: string]
  remove: [id: string]
}>()

const pendingDeleteSessionId = ref('')
const pendingDeleteSessionTitle = ref('')

function createSessionOptions(session: SidebarSessionItem): DropdownOption[] {
  return [
    {
      label: session.pinned ? '取消置顶' : '置顶',
      key: session.pinned ? 'unpin' : 'pin',
      icon: () =>
        h(NIcon, null, {
          default: () => h(session.pinned ? RemoveCircleOutline : PinOutline),
        }),
    },
    {
      label: () =>
        h(
          'span',
          {
            style: 'color: #dc2626;',
          },
          '删除',
        ),
      key: 'delete',
      icon: () =>
        h(
          'span',
          {
            style: 'color: #dc2626; display: inline-flex; align-items: center;',
          },
          [
            h(NIcon, null, {
              default: () => h(TrashOutline),
            }),
          ],
        ),
    },
  ]
}

function handleOptionSelect(key: string, sessionId: string) {
  if (key === 'pin' || key === 'unpin') {
    emit('pin', sessionId)
    return
  }

  if (key === 'delete') {
    const targetSession = props.sessions.find((session) => session.id === sessionId)
    pendingDeleteSessionId.value = sessionId
    pendingDeleteSessionTitle.value = targetSession?.title ?? '这个会话'
  }
}

function confirmDelete() {
  if (!pendingDeleteSessionId.value) {
    return
  }

  emit('remove', pendingDeleteSessionId.value)
  pendingDeleteSessionId.value = ''
  pendingDeleteSessionTitle.value = ''
}

function cancelDelete() {
  pendingDeleteSessionId.value = ''
  pendingDeleteSessionTitle.value = ''
}
</script>

<template>
  <section>
    <div class="mb-3 flex items-center justify-between px-1">
      <span v-if="!collapsed" class="text-xs font-medium tracking-[0.08em] text-slate-400">
        {{ title || '历史对话' }}
      </span>
      <n-tooltip v-if="!collapsed" trigger="hover">
        <template #trigger>
          <n-button quaternary circle @click="emit('more')">
            <template #icon>
              <n-icon>
                <FileTrayFullOutline />
              </n-icon>
            </template>
          </n-button>
        </template>
        管理历史会话
      </n-tooltip>
    </div>

    <div class="space-y-2">
      <n-tooltip
        v-for="session in sessions"
        :key="session.id"
        :disabled="!collapsed"
        trigger="hover"
      >
        <template #trigger>
          <button
            type="button"
            class="session-item group w-full rounded-2xl text-left transition"
            :class="
              activeSessionId === session.id
                ? 'bg-white shadow-sm ring-1 ring-[#e6dfd3]'
                : 'hover:bg-white/70'
            "
            @click="emit('select', session.id)"
          >
            <div
              class="flex items-start"
              :class="collapsed ? 'justify-center px-2 py-3' : 'gap-3 px-3 py-3'"
            >
              <div
                class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f4efe6] text-slate-600"
              >
                <span class="text-xs font-semibold">{{ session.title.slice(0, 1) }}</span>
              </div>

              <div v-if="!collapsed" class="min-w-0 flex-1">
                <div class="flex items-center gap-2">
                  <div class="min-w-0 flex-1">
                    <div class="flex min-h-8 items-center gap-1.5">
                      <span class="truncate text-sm font-medium text-slate-800">
                        {{ session.title }}
                      </span>
                      <span
                        v-if="session.pinned"
                        class="inline-flex h-5 items-center rounded-full bg-sky-100 px-2 text-[10px] font-medium text-sky-700"
                      >
                        置顶
                      </span>
                    </div>
                  </div>

                  <div class="flex items-center gap-1">
                    <n-dropdown
                      trigger="click"
                      :options="createSessionOptions(session)"
                      @select="handleOptionSelect(String($event), session.id)"
                    >
                      <n-button quaternary circle class="session-action-button" @click.stop>
                        <template #icon>
                          <n-icon size="16">
                            <EllipsisHorizontal />
                          </n-icon>
                        </template>
                      </n-button>
                    </n-dropdown>
                  </div>
                </div>
              </div>
            </div>
          </button>
        </template>
        {{ session.title }}
      </n-tooltip>
    </div>

    <n-modal
      :show="Boolean(pendingDeleteSessionId)"
      preset="dialog"
      title="删除会话"
      positive-text="删除"
      negative-text="取消"
      @positive-click="confirmDelete"
      @negative-click="cancelDelete"
      @close="cancelDelete"
    >
      确认删除“{{ pendingDeleteSessionTitle }}”吗？删除后不可恢复。
    </n-modal>
  </section>
</template>

<style scoped>
.session-action-button {
  opacity: 0;
  pointer-events: none;
  transform: translateX(4px);
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}

.session-item:hover .session-action-button,
.session-item:focus-within .session-action-button {
  opacity: 1;
  pointer-events: auto;
  transform: translateX(0);
}

.session-action-button:hover {
  opacity: 1;
}
</style>
