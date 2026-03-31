<script setup lang="ts">
import { NButton, NIcon } from 'naive-ui'
import { AddOutline } from '@vicons/ionicons5'
import type { SidebarSectionCard } from './sidebar.types'

defineProps<{
  title?: string
  card?: SidebarSectionCard
  collapsed?: boolean
}>()

const emit = defineEmits<{
  create: []
}>()
</script>

<template>
  <section v-if="title || card">
    <div class="mb-3 flex items-center justify-between px-1">
      <span v-if="!collapsed" class="text-xs font-medium tracking-[0.08em] text-slate-400">
        {{ title }}
      </span>
      <n-button v-if="!collapsed" text class="!text-slate-500" @click="emit('create')">
        <template #icon>
          <n-icon>
            <AddOutline />
          </n-icon>
        </template>
      </n-button>
    </div>

    <button
      v-if="card"
      type="button"
      class="flex w-full rounded-[24px] border border-dashed border-[#e3ddcf] bg-[#f8f6f0] transition hover:border-[#d9d1c1] hover:bg-white"
      :class="
        collapsed
          ? 'h-[72px] items-center justify-center'
          : 'min-h-[116px] flex-col justify-center px-4 py-5'
      "
      @click="emit('create')"
    >
      <div
        class="flex h-8 w-8 items-center justify-center rounded-full border border-[#d8d0c2] text-slate-500"
      >
        <n-icon size="16">
          <AddOutline />
        </n-icon>
      </div>
      <template v-if="!collapsed">
        <div class="mt-3 text-sm font-medium text-slate-700">{{ card.title }}</div>
        <p v-if="card.description" class="mt-1 text-xs leading-5 text-slate-400">
          {{ card.description }}
        </p>
      </template>
    </button>
  </section>
</template>
