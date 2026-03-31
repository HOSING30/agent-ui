<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useMessage } from 'naive-ui'
import { useRoute, useRouter } from 'vue-router'
import { BookmarkOutline, CodeSlashOutline, CubeOutline } from '@vicons/ionicons5'
import AppSidebar from '../components/AppSidebar.vue'
import ChatEmptyState from '../components/ChatEmptyState.vue'
import ChatSessionPanel from '../components/ChatSessionPanel.vue'
import { useWorkspaceStore } from '../stores/workspace'

const workspace = useWorkspaceStore()
const route = useRoute()
const router = useRouter()
const feedback = useMessage()
const draft = ref('')
const selectedQuickAction = ref('')
const sidebarCollapsed = ref(false)

const { activeAgent, sessions } = storeToRefs(workspace)

const quickActions = ['写作', 'PPT', '设计', 'Excel', '网页', '图表']
const routeSessionId = computed(() =>
  typeof route.params.sessionId === 'string' ? route.params.sessionId : null,
)

const currentSession = computed(() => workspace.getSessionById(routeSessionId.value))
const currentAgent = computed(() => {
  if (!currentSession.value) {
    return activeAgent.value
  }

  return workspace.getAgentById(currentSession.value.agentId) ?? activeAgent.value
})

const hasActiveSession = computed(() => Boolean(currentSession.value))
const currentSessionMessages = computed(() => currentSession.value?.messages ?? [])

const sidebarNavItems = [
  { key: 'favorites', label: '收藏夹', icon: BookmarkOutline },
  { key: 'skills', label: '技能商店', icon: CubeOutline },
  { key: 'workflow', label: '编排', icon: CodeSlashOutline },
]

const sidebarSessions = computed(() =>
  [...sessions.value]
    .sort((left, right) => Number(Boolean(right.pinned)) - Number(Boolean(left.pinned)))
    .map((session) => ({
      id: session.id,
      title: session.title,
      pinned: session.pinned,
    })),
)

watch(
  routeSessionId,
  (sessionId) => {
    if (sessionId && !currentSession.value) {
      router.replace({ name: 'console-home' })
      return
    }

    if (currentSession.value) {
      workspace.selectAgent(currentSession.value.agentId)
    }
  },
  { immediate: true },
)

function toggleSidebar() {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

function selectQuickAction(action: string) {
  selectedQuickAction.value = action
}

function openNewSession() {
  router.push({ name: 'console-home' })
}

function openSession(sessionId: string) {
  router.push({
    name: 'console-session',
    params: { sessionId },
  })
}

function removeSession(sessionId: string) {
  const deletingCurrent = routeSessionId.value === sessionId
  workspace.deleteSession(sessionId)

  if (!deletingCurrent) {
    return
  }

  const fallbackSession = sessions.value[0]
  if (fallbackSession) {
    openSession(fallbackSession.id)
    return
  }

  openNewSession()
}

async function sendMessage() {
  const content = draft.value.trim()
  if (!content) {
    feedback.warning('请先输入一条消息')
    return
  }

  let targetSessionId = routeSessionId.value

  if (!targetSessionId) {
    const newSession = workspace.createSession({
      title: content.slice(0, 18),
    })

    targetSessionId = newSession.id
    await router.push({
      name: 'console-session',
      params: { sessionId: newSession.id },
    })
  }

  draft.value = ''
  selectedQuickAction.value = ''

  try {
    await workspace.sendUserMessage(targetSessionId, content)
  } catch (error) {
    const message =
      error instanceof Error ? error.message : '流式聊天请求失败，请稍后重试'
    feedback.error(message)
  }
}
</script>

<template>
  <div class="h-screen overflow-hidden bg-[#f7f6f3] text-slate-900">
    <div class="flex h-full overflow-hidden">
      <AppSidebar
        brand-name="睿服科技"
        :brand-subtitle="currentAgent.name"
        :nav-items="sidebarNavItems"
        :sessions="sidebarSessions"
        :active-session-id="routeSessionId ?? ''"
        :collapsed="sidebarCollapsed"
        section-title="长期计划"
        :section-card="{ title: '创建计划', description: '按主题归档你的任务与对话' }"
        @toggle-collapse="toggleSidebar"
        @create-session="openNewSession"
        @create-plan="feedback.info('这里可以接入计划创建逻辑')"
        @select-nav="(key) => feedback.info(`点击了菜单：${key}`)"
        @pin-session="workspace.togglePinSession"
        @delete-session="removeSession"
        @select-session="openSession"
      />

      <main class="flex min-w-0 flex-1 flex-col overflow-hidden">
        <div
          class="mx-auto flex min-h-0 w-full max-w-[1080px] flex-1 flex-col overflow-hidden px-6 pb-8 pt-6 md:px-10"
        >
          <ChatEmptyState
            v-if="!hasActiveSession"
            :draft="draft"
            :quick-actions="quickActions"
            :selected-action="selectedQuickAction"
            @update:draft="draft = $event"
            @select-action="selectQuickAction"
            @send="sendMessage"
          />

          <ChatSessionPanel
            v-else
            :agent-name="currentAgent.name"
            :session-title="currentSession?.title ?? ''"
            :messages="currentSessionMessages"
            :draft="draft"
            @update:draft="draft = $event"
            @send="sendMessage"
          />
        </div>
      </main>
    </div>
  </div>
</template>
