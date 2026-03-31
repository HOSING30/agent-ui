<script setup lang="ts">
import { computed, h, type Component } from 'vue'
import { NAvatar, NButton, NIcon, NScrollbar, NTooltip } from 'naive-ui'
import {
  AddOutline,
  ChevronBackOutline,
  ChevronForwardOutline,
} from '@vicons/ionicons5'
import SidebarNavList from './SidebarNavList.vue'
import SidebarPlanSection from './SidebarPlanSection.vue'
import SidebarSessionList from './SidebarSessionList.vue'
import type { SidebarNavItem, SidebarSectionCard, SidebarSessionItem } from './sidebar.types'

const props = withDefaults(
  defineProps<{
    brandName: string
    brandSubtitle?: string
    navItems: SidebarNavItem[]
    sessions: SidebarSessionItem[]
    activeSessionId?: string
    collapsed?: boolean
    sectionTitle?: string
    sectionCard?: SidebarSectionCard
  }>(),
  {
    brandSubtitle: '',
    activeSessionId: '',
    collapsed: false,
    sectionTitle: '',
    sectionCard: undefined,
  },
)

const emit = defineEmits<{
  toggleCollapse: []
  createSession: []
  selectNav: [key: string]
  selectSession: [id: string]
  pinSession: [id: string]
  deleteSession: [id: string]
  moreAction: []
  createPlan: []
}>()

const sidebarWidth = computed(() => (props.collapsed ? '88px' : '280px'))

function iconRender(icon: Component) {
  return () => h(NIcon, null, { default: () => h(icon) })
}
</script>

<template>
  <aside
    class="flex h-screen shrink-0 flex-col border-r border-[#ece8df] bg-[#f5f3ee] px-3 py-5 transition-[width] duration-300"
    :style="{ width: sidebarWidth }"
  >
    <div
      class="px-1"
      :class="
        collapsed
          ? 'flex flex-col items-center gap-3'
          : 'flex items-center justify-between gap-2'
      "
    >
      <div
        v-if="!collapsed"
        class="min-w-0 flex items-center gap-3"
        :class="collapsed ? 'justify-center' : ''"
      >
        <div
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-violet-500 text-white"
        >
          <span class="text-sm font-semibold">AI</span>
        </div>
        <div v-if="!collapsed" class="min-w-0">
          <div class="truncate text-sm font-semibold text-slate-900">{{ brandName }}</div>
          <p v-if="brandSubtitle" class="truncate text-xs text-slate-500">{{ brandSubtitle }}</p>
        </div>
      </div>

      <n-button quaternary circle @click="emit('toggleCollapse')">
        <template #icon>
          <n-icon>
            <component :is="collapsed ? ChevronForwardOutline : ChevronBackOutline" />
          </n-icon>
        </template>
      </n-button>
    </div>

    <div :style="{ marginTop: collapsed ? '24px' : '20px' }">
      <n-tooltip v-if="collapsed" trigger="hover">
        <template #trigger>
          <n-button
            class="sidebar-create-button sidebar-create-button-collapsed"
            secondary
            strong
            block
            circle
            :render-icon="iconRender(AddOutline)"
            @click="emit('createSession')"
          />
        </template>
        新对话
      </n-tooltip>

      <n-button
        v-else
        class="sidebar-create-button"
        secondary
        strong
        block
        :render-icon="iconRender(AddOutline)"
        @click="emit('createSession')"
      >
        新对话
      </n-button>
    </div>

    <n-scrollbar class="mt-6 flex-1 pr-1">
      <div class="space-y-6">
        <SidebarNavList
          :items="navItems"
          :collapsed="collapsed"
          @select="emit('selectNav', $event)"
        />

        <SidebarPlanSection
          :title="sectionTitle"
          :card="sectionCard"
          :collapsed="collapsed"
          @create="emit('createPlan')"
        />

        <SidebarSessionList
          title="历史对话"
          :sessions="sessions"
          :active-session-id="activeSessionId"
          :collapsed="collapsed"
          @more="emit('moreAction')"
          @pin="emit('pinSession', $event)"
          @remove="emit('deleteSession', $event)"
          @select="emit('selectSession', $event)"
        />
      </div>
    </n-scrollbar>

    <div class="mt-4 border-t border-[#e8e2d7] pt-4">
      <div class="flex items-center" :class="collapsed ? 'justify-center' : 'gap-3 px-1'">
        <n-avatar round color="#3b82f6">R</n-avatar>
        <div v-if="!collapsed" class="min-w-0 flex-1">
          <div class="truncate text-sm font-medium text-slate-900">RootUser_2123605415</div>
          <p class="text-xs text-slate-500">个人免费版</p>
        </div>
      </div>
    </div>
  </aside>
</template>

<style scoped>
:deep(.sidebar-create-button) {
  height: 44px;
  border-radius: 9999px;
  background: #e6e1d6;
  color: #0f172a;
}

:deep(.sidebar-create-button:hover) {
  background: #ddd7ca;
  color: #0f172a;
}

:deep(.sidebar-create-button .n-button__content) {
  font-weight: 600;
}

:deep(.sidebar-create-button-collapsed) {
  padding-left: 0;
  padding-right: 0;
}
</style>
