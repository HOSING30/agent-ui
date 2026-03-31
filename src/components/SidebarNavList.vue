<script setup lang="ts">
import { NBadge, NIcon } from 'naive-ui'
import type { SidebarNavItem } from './sidebar.types'

defineProps<{
  items: SidebarNavItem[]
  collapsed?: boolean
}>()

const emit = defineEmits<{
  select: [key: string]
}>()
</script>

<template>
  <section>
    <div class="space-y-1">
      <button
        v-for="item in items"
        :key="item.key"
        type="button"
        class="flex w-full items-center rounded-2xl px-3 py-2.5 text-left text-sm text-slate-700 transition hover:bg-white/80"
        :class="collapsed ? 'justify-center' : 'gap-3'"
        @click="emit('select', item.key)"
      >
        <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-slate-700">
          <n-icon size="18">
            <component :is="item.icon" />
          </n-icon>
        </div>
        <template v-if="!collapsed">
          <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
          <n-badge v-if="item.badge" :value="item.badge" :max="99" />
        </template>
      </button>
    </div>
  </section>
</template>
