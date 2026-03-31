<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { NAvatar, NButton, NIcon } from 'naive-ui'
import { ArrowDownOutline } from '@vicons/ionicons5'
import type { AgentMessage } from '../stores/workspace'
import ChatComposer from './ChatComposer.vue'

const props = defineProps<{
  agentName: string
  sessionTitle: string
  messages: AgentMessage[]
  draft: string
}>()

const emit = defineEmits<{
  'update:draft': [value: string]
  send: []
}>()

const messageScrollRef = ref<HTMLElement | null>(null)
const bottomAnchorRef = ref<HTMLElement | null>(null)
const showScrollToBottom = ref(false)
const autoScrollThreshold = 72

function isNearBottom() {
  const container = messageScrollRef.value
  if (!container) {
    return true
  }

  const distanceToBottom = container.scrollHeight - container.scrollTop - container.clientHeight
  return distanceToBottom <= autoScrollThreshold
}

function scrollToBottom(behavior: ScrollBehavior = 'smooth') {
  bottomAnchorRef.value?.scrollIntoView({
    behavior,
    block: 'end',
  })
}

function syncScrollToBottomButton() {
  showScrollToBottom.value = !isNearBottom()
}

function handleMessageScroll() {
  syncScrollToBottomButton()
}

watch(
  () => props.messages.map((item) => `${item.id}:${item.content.length}`).join('|'),
  async (_value, previousValue) => {
    await nextTick()
    scrollToBottom(previousValue === undefined ? 'auto' : 'smooth')
    syncScrollToBottomButton()
  },
  { immediate: true },
)
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <div class="mb-6 border-b border-[#ece6db] pb-4">
      <div class="flex items-center gap-3">
        <n-avatar round color="#111827">{{ props.agentName.slice(0, 1) }}</n-avatar>
        <div class="min-w-0">
          <div class="truncate text-lg font-semibold text-slate-900">
            {{ props.sessionTitle }}
          </div>
          <p class="text-sm text-slate-500">{{ props.agentName }}</p>
        </div>
      </div>
    </div>

    <div class="relative min-h-0 flex-1">
      <div ref="messageScrollRef" class="h-full overflow-y-auto pr-2" @scroll="handleMessageScroll">
        <div class="mx-auto flex w-full max-w-[760px] flex-col gap-6 pb-6">
          <div
            v-for="item in props.messages"
            :key="item.id"
            class="flex"
            :class="item.role === 'user' ? 'justify-end' : 'justify-start'"
          >
            <div class="flex max-w-[82%] gap-3" :class="item.role === 'user' ? 'flex-row-reverse' : ''">
              <n-avatar
                round
                :color="item.role === 'user' ? '#d6d3d1' : '#111827'"
                class="mt-1 shrink-0"
              >
                {{ item.role === 'user' ? '我' : props.agentName.slice(0, 1) }}
              </n-avatar>

              <div>
                <div class="mb-2 text-xs text-slate-400">
                  {{ item.role === 'user' ? '我' : props.agentName }} · {{ item.createdAt }}
                </div>
                <div
                  class="rounded-[24px] px-4 py-3 text-sm leading-7 shadow-sm"
                  :class="
                    item.role === 'user'
                      ? 'bg-[#ded9cc] text-slate-900'
                      : item.role === 'system'
                        ? 'bg-[#f1eadc] text-slate-700'
                        : 'bg-white text-slate-900'
                  "
                >
                  {{ item.content }}
                </div>
              </div>
            </div>
          </div>

          <div ref="bottomAnchorRef" class="h-px w-full" />
        </div>
      </div>

      <n-button
        v-if="showScrollToBottom"
        circle
        secondary
        strong
        class="!absolute !bottom-4 !right-4 !h-11 !w-11 !rounded-full !border !border-[#d8e4f8] !bg-white/95 !text-sky-600 shadow-[0_12px_30px_rgba(15,23,42,0.12)] backdrop-blur"
        @click="scrollToBottom()"
      >
        <template #icon>
          <n-icon size="20">
            <ArrowDownOutline />
          </n-icon>
        </template>
      </n-button>
    </div>

    <div class="mx-auto mt-4 w-full max-w-[760px]">
      <ChatComposer
        :draft="props.draft"
        placeholder="继续追问，或让它帮你处理新的任务"
        :min-rows="3"
        :max-rows="5"
        :show-footer-hint="false"
        :show-tools="true"
        :circle-send="true"
        send-button-text="发送"
        @update:draft="emit('update:draft', $event)"
        @send="emit('send')"
      />
    </div>
  </div>
</template>
