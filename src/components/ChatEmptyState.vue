<script setup lang="ts">
import { NTag } from 'naive-ui'
import ChatComposer from './ChatComposer.vue'

const props = defineProps<{
  draft: string
  quickActions: string[]
  selectedAction?: string
}>()

const emit = defineEmits<{
  'update:draft': [value: string]
  'select-action': [value: string]
  send: []
}>()
</script>

<template>
  <div class="flex flex-1 flex-col items-center justify-center pb-16 pt-8">
    <h1 class="text-center text-4xl font-semibold tracking-tight text-slate-900">
      下午好！有什么工作要处理？
    </h1>

    <div class="mt-10 w-full max-w-[760px]">
      <ChatComposer
        :draft="props.draft"
        placeholder="给我发消息或布置任务"
        :min-rows="4"
        :max-rows="6"
        :show-tools="true"
        :circle-send="true"
        :selected-quick-action="props.selectedAction"
        @update:draft="emit('update:draft', $event)"
        @send="emit('send')"
      />
    </div>

    <div class="mt-5 flex flex-wrap items-center justify-center gap-3">
      <n-tag
        v-for="action in props.quickActions"
        :key="action"
        round
        bordered
        checkable
        :checked="props.selectedAction === action"
        class="!cursor-pointer !px-4 !py-1 !transition-colors"
        :class="
          props.selectedAction === action
            ? '!border-sky-200 !bg-sky-100 !text-sky-700'
            : '!border-[#e7e0d5] !bg-white !text-slate-700'
        "
        @click="emit('select-action', props.selectedAction === action ? '' : action)"
      >
        {{ action }}
      </n-tag>
    </div>
  </div>
</template>
