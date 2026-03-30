<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useMessage } from 'naive-ui'
import {
  NAvatar,
  NButton,
  NIcon,
  NInput,
  NScrollbar,
  NSpace,
  NTag,
  NText,
} from 'naive-ui'
import {
  AddOutline,
  ChatbubbleEllipsesOutline,
  DocumentTextOutline,
  EllipsisHorizontal,
  SendOutline,
  SparklesOutline,
} from '@vicons/ionicons5'
import { useWorkspaceStore } from '../stores/workspace'

const workspace = useWorkspaceStore()
const feedback = useMessage()
const draft = ref('')

const { activeAgent, activeSession, sessions } = storeToRefs(workspace)

const quickActions = ['写作', 'PPT', '设计', 'Excel', '网页', '图表']

const currentSessionMessages = computed(() => activeSession.value.messages)

function iconRender(icon: object) {
  return () => h(NIcon, null, { default: () => h(icon) })
}

function sendMessage() {
  if (!draft.value.trim()) {
    feedback.warning('先输入一条消息')
    return
  }

  workspace.sendUserMessage(draft.value)
  draft.value = ''
}
</script>

<template>
  <div class="min-h-screen bg-[#f7f6f3] text-slate-900">
    <div class="flex min-h-screen">
      <aside
        class="flex w-[280px] shrink-0 flex-col border-r border-[#ece8df] bg-[#f5f3ee] px-4 py-5"
      >
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div
              class="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-violet-500 text-white"
            >
              <n-icon size="18">
                <SparklesOutline />
              </n-icon>
            </div>
            <div>
              <div class="text-sm font-semibold text-slate-900">智能助手</div>
              <p class="text-xs text-slate-500">{{ activeAgent.name }}</p>
            </div>
          </div>

          <n-button quaternary circle>
            <template #icon>
              <n-icon>
                <EllipsisHorizontal />
              </n-icon>
            </template>
          </n-button>
        </div>

        <n-button
          class="mt-5 !h-11 !rounded-full !bg-[#e6e1d6] !text-slate-900"
          secondary
          strong
          block
          :render-icon="iconRender(AddOutline)"
        >
          新对话
        </n-button>

        <div class="mt-6">
          <p class="mb-3 text-xs font-medium tracking-[0.08em] text-slate-400">历史对话</p>

          <n-scrollbar class="max-h-[calc(100vh-170px)] pr-2">
            <div class="space-y-2">
              <button
                v-for="session in sessions"
                :key="session.id"
                type="button"
                class="w-full rounded-2xl px-3 py-3 text-left transition"
                :class="
                  activeSession.id === session.id
                    ? 'bg-white shadow-sm ring-1 ring-[#e6dfd3]'
                    : 'hover:bg-white/70'
                "
                @click="workspace.selectSession(session.id)"
              >
                <div class="flex items-start gap-3">
                  <div
                    class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f4efe6] text-slate-600"
                  >
                    <n-icon size="16">
                      <DocumentTextOutline />
                    </n-icon>
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="truncate text-sm font-medium text-slate-800">
                      {{ session.title }}
                    </div>
                    <p class="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                      {{ session.messages[session.messages.length - 1]?.content }}
                    </p>
                  </div>
                </div>
              </button>
            </div>
          </n-scrollbar>
        </div>
      </aside>

      <main class="flex min-w-0 flex-1 flex-col">
        <div class="mx-auto flex w-full max-w-[1080px] flex-1 flex-col px-6 pb-8 pt-6 md:px-10">
          <div class="flex items-center justify-center">
            <div
              class="rounded-full border border-[#eee8dc] bg-white/70 px-4 py-2 text-sm text-slate-500"
            >
              限时体验：一键部署你的智能助手
            </div>
          </div>

          <div
            v-if="currentSessionMessages.length <= 3"
            class="flex flex-1 flex-col items-center justify-center pb-16 pt-8"
          >
            <h1 class="text-center text-4xl font-semibold tracking-tight text-slate-900">
              下午好！有哪些工作要处理？
            </h1>

            <div class="mt-10 w-full max-w-[760px] rounded-[28px] border border-[#ddd6c8] bg-white p-3 shadow-[0_8px_30px_rgba(15,23,42,0.05)]">
              <n-input
                v-model:value="draft"
                type="textarea"
                placeholder="给我发消息或布置任务"
                :autosize="{ minRows: 4, maxRows: 6 }"
                class="chat-input"
              />

              <div class="mt-3 flex items-center justify-between gap-3">
                <NSpace>
                  <div
                    class="flex h-9 w-9 items-center justify-center rounded-full border border-[#e7e0d5] text-slate-600"
                  >
                    <n-icon size="18">
                      <ChatbubbleEllipsesOutline />
                    </n-icon>
                  </div>
                  <div
                    class="flex h-9 w-9 items-center justify-center rounded-full border border-[#e7e0d5] text-slate-600"
                  >
                    <span class="text-sm font-medium">@</span>
                  </div>
                </NSpace>

                <n-button circle type="primary" :render-icon="iconRender(SendOutline)" @click="sendMessage" />
              </div>
            </div>

            <div class="mt-5 flex flex-wrap items-center justify-center gap-3">
              <n-tag
                v-for="action in quickActions"
                :key="action"
                round
                bordered
                class="!cursor-pointer !border-[#e7e0d5] !bg-white !px-4 !py-1 !text-slate-700"
              >
                {{ action }}
              </n-tag>
            </div>
          </div>

          <div v-else class="flex min-h-0 flex-1 flex-col">
            <div class="mb-6 border-b border-[#ece6db] pb-4">
              <div class="flex items-center gap-3">
                <n-avatar round color="#111827">{{ activeAgent.name.slice(0, 1) }}</n-avatar>
                <div class="min-w-0">
                  <div class="truncate text-lg font-semibold text-slate-900">
                    {{ activeSession.title }}
                  </div>
                  <p class="text-sm text-slate-500">{{ activeAgent.name }}</p>
                </div>
              </div>
            </div>

            <n-scrollbar class="flex-1 pr-2">
              <div class="mx-auto flex w-full max-w-[760px] flex-col gap-6 pb-6">
                <div
                  v-for="item in currentSessionMessages"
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
                      {{ item.role === 'user' ? '我' : activeAgent.name.slice(0, 1) }}
                    </n-avatar>

                    <div>
                      <div class="mb-2 text-xs text-slate-400">
                        {{ item.role === 'user' ? '我' : activeAgent.name }} · {{ item.createdAt }}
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
              </div>
            </n-scrollbar>

            <div class="mx-auto mt-4 w-full max-w-[760px]">
              <div class="rounded-[28px] border border-[#ddd6c8] bg-white p-3">
                <n-input
                  v-model:value="draft"
                  type="textarea"
                  placeholder="继续追问，或让它帮你处理新的任务"
                  :autosize="{ minRows: 3, maxRows: 5 }"
                  class="chat-input"
                />

                <div class="mt-3 flex items-center justify-between gap-3">
                  <n-text depth="3">Enter 发送，Shift + Enter 换行</n-text>
                  <n-button type="primary" :render-icon="iconRender(SendOutline)" @click="sendMessage">
                    发送
                  </n-button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
:deep(.chat-input .n-input-wrapper) {
  background: transparent !important;
  box-shadow: none !important;
  padding-left: 0;
  padding-right: 0;
}

:deep(.chat-input textarea) {
  font-size: 16px;
  line-height: 1.8;
}
</style>
