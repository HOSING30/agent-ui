<script setup lang="ts">
import { computed, h, watch, type Component } from 'vue'
import { NButton, NIcon, NSpace, NText } from 'naive-ui'
import { ArrowUpOutline, AttachOutline } from '@vicons/ionicons5'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'

const props = withDefaults(
  defineProps<{
    draft: string
    placeholder?: string
    minRows?: number
    maxRows?: number
    showTools?: boolean
    showFooterHint?: boolean
    sendButtonText?: string
    circleSend?: boolean
    selectedQuickAction?: string
  }>(),
  {
    placeholder: '',
    minRows: 3,
    maxRows: 5,
    showTools: false,
    showFooterHint: false,
    sendButtonText: '发送',
    circleSend: false,
    selectedQuickAction: '',
  },
)

const emit = defineEmits<{
  'update:draft': [value: string]
  send: []
}>()

const minHeight = computed(() => `${props.minRows * 28 + 16}px`)
const maxHeight = computed(() => `${props.maxRows * 28 + 16}px`)
const canSend = computed(() => props.draft.trim().length > 0)

function iconRender(icon: Component) {
  return () => h(NIcon, null, { default: () => h(icon) })
}

function insertQuickAction(value: string) {
  if (!editor.value || !value) {
    return
  }

  editor.value.chain().focus().insertContent(`${value} `).run()
}

function handleSend() {
  emit('send')
}

const editor = useEditor({
  extensions: [
    StarterKit.configure({
      heading: false,
      blockquote: false,
      codeBlock: false,
      horizontalRule: false,
    }),
    Placeholder.configure({
      placeholder: props.placeholder,
      emptyEditorClass: 'is-editor-empty',
    }),
  ],
  content: props.draft,
  editorProps: {
    attributes: {
      class: 'chat-editor-content',
      'data-placeholder': props.placeholder,
    },
    handleKeyDown(_view, event) {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault()
        handleSend()
        return true
      }

      return false
    },
  },
  onUpdate({ editor }) {
    emit('update:draft', editor.getText())
  },
})

watch(
  () => props.draft,
  (value) => {
    if (!editor.value) {
      return
    }

    const currentText = editor.value.getText()
    if (currentText === value) {
      return
    }

    editor.value.commands.setContent(value, { emitUpdate: false })
  },
)

watch(
  () => props.selectedQuickAction,
  (value, previousValue) => {
    if (!value || value === previousValue) {
      return
    }

    insertQuickAction(value)
  },
)
</script>

<template>
  <div
    class="chat-composer rounded-[28px] border border-[#ddd6c8] bg-white px-3 py-3 shadow-[0_8px_30px_rgba(15,23,42,0.05)]"
  >
    <div class="chat-editor-shell overflow-y-auto" :style="{ maxHeight }">
      <EditorContent v-if="editor" :editor="editor" class="chat-editor" :style="{ minHeight }" />
    </div>

    <div class="mt-3 flex items-center justify-between gap-3">
      <NSpace v-if="props.showTools">
        <button
          type="button"
          class="flex h-9 w-9 items-center justify-center rounded-full border border-[#e7e0d5] text-slate-600"
        >
          <n-icon size="18">
            <AttachOutline />
          </n-icon>
        </button>
      </NSpace>

      <n-text v-else-if="props.showFooterHint" depth="3">Enter 发送，Shift + Enter 换行</n-text>

      <div v-else />

      <n-button
        :circle="props.circleSend"
        type="info"
        :render-icon="iconRender(ArrowUpOutline)"
        :disabled="!canSend"
        @click="handleSend"
      >
        <template v-if="!props.circleSend">
          {{ props.sendButtonText }}
        </template>
      </n-button>
    </div>
  </div>
</template>

<style scoped>
.chat-editor {
  width: 100%;
  min-height: inherit;
}

.chat-editor-shell {
  display: flex;
  align-items: stretch;
  border-radius: 20px;
  background: transparent;
}

:deep(.chat-editor) {
  min-height: inherit;
}

:deep(.chat-editor .ProseMirror) {
  width: 100%;
  min-height: inherit;
}

:deep(.chat-editor-content) {
  width: 100%;
  min-height: inherit;
  box-sizing: border-box;
  outline: none;
  padding: 9px 11px 7px;
  font-size: 16px;
  line-height: 1.8;
  color: #0f172a;
  white-space: pre-wrap;
  word-break: break-word;
  caret-color: #0f172a;
  border-radius: 18px;
  transition:
    background-color 0.18s ease,
    box-shadow 0.18s ease;
}

:deep(.chat-editor-content p) {
  margin: 0;
}

:deep(.chat-editor-content > * + *) {
  margin-top: 0.25rem;
}

:deep(.chat-editor-content:focus) {
  outline: none;
  background: rgba(248, 250, 252, 0.45);
}

:deep(.chat-editor-content p.is-editor-empty:first-child::before) {
  content: attr(data-placeholder);
  color: #9ca3af;
  float: left;
  height: 0;
  pointer-events: none;
}

.chat-composer:focus-within {
  border-color: #d6d3c8;
  box-shadow:
    0 8px 30px rgba(15, 23, 42, 0.05),
    0 0 0 1px rgba(214, 211, 200, 0.65);
}
</style>
