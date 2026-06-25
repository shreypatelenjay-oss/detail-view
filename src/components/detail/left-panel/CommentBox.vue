<script setup>
import { ref, computed, nextTick, onBeforeUnmount, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useUsersStore } from '../../../stores/usersStore.js'

const usersStore = useUsersStore()
const { users: mentionUsers, currentUser } = storeToRefs(usersStore)

const props = defineProps({
  comments: { type: Array, default: () => [] },
})

const emit = defineEmits(['add'])

// ── Panel state ──────────────────────────────────────────────────────────────
const panel = ref('none') // 'none' | 'add' | 'view'

function openPanel(mode) {
  panel.value = panel.value === mode ? 'none' : mode
  if (panel.value === 'add') nextTick(() => textareaRef.value?.focus())
}

function closePanel() {
  panel.value = 'none'
  commentText.value = ''
  mentionQuery.value = ''
  showMention.value = false
}

// ── Composer ─────────────────────────────────────────────────────────────────
const textareaRef = ref(null)
const commentText = ref('')

function submit() {
  const text = commentText.value.trim()
  if (!text) return
  emit('add', { text, author: currentUser.value?.name ?? 'You', createdAt: new Date().toISOString() })
  commentText.value = ''
  mentionQuery.value = ''
  showMention.value = false
  panel.value = 'view'
}

function onKeydown(e) {
  if (showMention.value) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      mentionIndex.value = Math.min(mentionIndex.value + 1, filteredMentions.value.length - 1)
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      mentionIndex.value = Math.max(mentionIndex.value - 1, 0)
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      pickMention(filteredMentions.value[mentionIndex.value])
    }
    if (e.key === 'Escape') {
      showMention.value = false
    }
    return
  }
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submit()
}

function onInput(e) {
  const val = e.target.value
  const cursor = e.target.selectionStart
  const before = val.slice(0, cursor)
  const match = before.match(/@(\w*)$/)
  if (match) {
    mentionQuery.value = match[1]
    mentionIndex.value = 0
    showMention.value = true
  } else {
    showMention.value = false
  }
}

// ── @ mention ────────────────────────────────────────────────────────────────
const showMention = ref(false)
const mentionQuery = ref('')
const mentionIndex = ref(0)
const mentionButtonRef = ref(null)
const mentionPopoverRef = ref(null)
const mentionPopoverStyle = ref({})

const filteredMentions = computed(() =>
  mentionQuery.value
    ? mentionUsers.value.filter((u) => {
        const query = mentionQuery.value.toLowerCase()
        return (
          u.name.toLowerCase().includes(query) ||
          u.handle.toLowerCase().includes(query) ||
          u.role.toLowerCase().includes(query)
        )
      })
    : mentionUsers.value
)

function pickMention(user) {
  if (!user) return
  const el = textareaRef.value
  const cursor = el.selectionStart
  const val = commentText.value
  const before = val.slice(0, cursor)
  const after = val.slice(cursor)
  const replaced = before.replace(/@\w*$/, `@${user.name} `)
  commentText.value = replaced + after
  showMention.value = false
  nextTick(() => {
    el.focus()
    const pos = replaced.length
    el.setSelectionRange(pos, pos)
  })
}

function insertMentionTrigger() {
  commentText.value += '@'
  showMention.value = true
  mentionQuery.value = ''
  mentionIndex.value = 0
  nextTick(() => textareaRef.value?.focus())
}

// Wrap selected text in the textarea with a markdown-style delimiter.
// If no text is selected, inserts the delimiter pair and places the cursor inside.
function wrapSelection(delimiter) {
  const el = textareaRef.value
  if (!el) return
  const start = el.selectionStart
  const end = el.selectionEnd
  const val = commentText.value
  const selected = val.slice(start, end)
  const wrapped = selected ? `${delimiter}${selected}${delimiter}` : `${delimiter}${delimiter}`
  commentText.value = val.slice(0, start) + wrapped + val.slice(end)
  nextTick(() => {
    el.focus()
    const pos = selected ? start + wrapped.length : start + delimiter.length
    el.setSelectionRange(pos, pos)
  })
}

function insertEmoji(emoji) {
  const el = textareaRef.value
  if (!el) return
  const pos = el.selectionStart ?? commentText.value.length
  commentText.value = commentText.value.slice(0, pos) + emoji + commentText.value.slice(pos)
  nextTick(() => {
    el.focus()
    el.setSelectionRange(pos + emoji.length, pos + emoji.length)
  })
}

function updateMentionPosition() {
  if (!showMention.value) return

  const buttonEl = mentionButtonRef.value
  const popoverEl = mentionPopoverRef.value

  if (!buttonEl || !popoverEl) return

  const gap = 8
  const margin = 12
  const buttonRect = buttonEl.getBoundingClientRect()
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const width = Math.min(320, viewportWidth - margin * 2)

  let left = buttonRect.left
  if (left + width > viewportWidth - margin) {
    left = viewportWidth - margin - width
  }
  left = Math.max(margin, left)

  const top = Math.max(margin, buttonRect.bottom + gap)
  const maxHeight = Math.max(88, viewportHeight - top - margin)

  mentionPopoverStyle.value = {
    top: `${Math.round(top)}px`,
    left: `${Math.round(left)}px`,
    width: `${Math.round(width)}px`,
    maxHeight: `${Math.round(maxHeight)}px`,
  }
}

watch(showMention, async (open) => {
  if (!open) return
  await nextTick()
  updateMentionPosition()
})

if (typeof window !== 'undefined') {
  window.addEventListener('resize', updateMentionPosition)
  window.addEventListener('scroll', updateMentionPosition, true)
}

onBeforeUnmount(() => {
  if (typeof window === 'undefined') return
  window.removeEventListener('resize', updateMentionPosition)
  window.removeEventListener('scroll', updateMentionPosition, true)
})

// ── Helpers ──────────────────────────────────────────────────────────────────
function formatTime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return (
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) +
    ' · ' +
    d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
  )
}

function getInitials(name) {
  if (!name) return '?'
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

const palette = [
  { bg: '#c6d2ff', color: '#432dd7' },
  { bg: '#fde68a', color: '#92400e' },
  { bg: '#bbf7d0', color: '#14532d' },
  { bg: '#fecaca', color: '#991b1b' },
  { bg: '#e9d5ff', color: '#6b21a8' },
  { bg: '#fed7aa', color: '#9a3412' },
]

function avatarStyle(author) {
  const idx = [...(author || '')].reduce((a, c) => a + c.charCodeAt(0), 0) % palette.length
  return palette[idx]
}

const latestComment = computed(() => props.comments[0] || null)

const commentSearch = ref('')

watch(panel, (val) => {
  if (val !== 'view') commentSearch.value = ''
})

const filteredComments = computed(() => {
  const q = commentSearch.value.trim().toLowerCase()
  if (!q) return props.comments
  return props.comments.filter(
    (c) =>
      c.text?.toLowerCase().includes(q) ||
      c.author?.toLowerCase().includes(q)
  )
})
</script>

<template>
  <div class="cb-root">
    <!-- ── Section header ── -->
    <div class="cb-header">
      <div class="cb-title">
        <i class="pi pi-comments" />
        Comments
      </div>
    </div>

    <!-- ── Latest comment preview (always visible) ── -->
    <div v-if="latestComment" class="cb-preview">
      <div class="cb-preview-author">
        <div class="cb-preview-dot" />
        {{ latestComment.author }}
      </div>
      <p class="cb-preview-text">{{ latestComment.text }}</p>
    </div>

    <!-- ── Toggle buttons ── -->
    <div class="cb-toggle-row">
      <button class="cb-toggle" :class="{ active: panel === 'add' }" @click="openPanel('add')">
        <i class="pi pi-plus" />
        Add Comment
      </button>
      <button class="cb-toggle" :class="{ active: panel === 'view' }" @click="openPanel('view')">
        <i class="pi pi-eye" />
        View
      </button>
    </div>

    <!-- ── Inline panels ── -->
    <div class="cb-panel" :class="{ open: panel !== 'none' }">
      <!-- ADD COMMENT -->
      <template v-if="panel === 'add'">
        <div class="cp-head">
          <div class="cp-head-left">
            <div
              class="cp-avatar"
              :style="{ background: currentUser?.bg ?? '#c6d2ff', color: currentUser?.color ?? '#432dd7' }"
            >{{ getInitials(currentUser?.name ?? 'You') }}</div>
            <span class="cp-head-name">Add a comment</span>
          </div>
          <button class="cp-close" @click="closePanel"><i class="pi pi-times" /></button>
        </div>

        <div class="cp-body">
          <!-- Composer -->
          <div class="cp-composer" :class="{ focused: commentText.length > 0 }">
            <!-- Toolbar always at top -->
            <div class="cp-toolbar">
              <div class="cp-tools">
                <button type="button" class="cp-tool-btn" title="Bold" @mousedown.prevent="wrapSelection('**')"><b>B</b></button>
                <button type="button" class="cp-tool-btn" title="Italic" @mousedown.prevent="wrapSelection('_')">
                  <i style="font-style: italic">I</i>
                </button>
                <span class="cp-tool-sep" />
                <div class="cp-mention-anchor">
                  <button
                    ref="mentionButtonRef"
                    type="button"
                    class="cp-tool-btn"
                    title="Mention"
                    @click="insertMentionTrigger"
                  >
                    @
                  </button>

                  <div
                    v-if="showMention && filteredMentions.length"
                    ref="mentionPopoverRef"
                    class="cp-mention-list"
                    :style="mentionPopoverStyle"
                  >
                    <div class="cp-mention-header">
                      <span>Mention a person</span>
                      <span>{{ filteredMentions.length }} people</span>
                    </div>
                    <div
                      v-for="(u, i) in filteredMentions"
                      :key="u.name"
                      class="cp-mention-item"
                      :class="{ selected: i === mentionIndex }"
                      @mousedown.prevent="pickMention(u)"
                    >
                      <div class="cp-mention-av" :style="{ background: u.bg, color: u.color }">
                        {{ getInitials(u.name) }}
                      </div>
                      <div class="cp-mention-copy">
                        <span class="cp-mention-name">{{ u.name }}</span>
                        <span class="cp-mention-meta">{{ u.role }} · @{{ u.handle }}</span>
                      </div>
                      <i class="pi pi-arrow-up-left cp-mention-hint" />
                    </div>
                  </div>
                </div>
                <button type="button" class="cp-tool-btn emoji-btn" title="Emoji" @mousedown.prevent="insertEmoji('😊')">😊</button>
              </div>
            </div>

            <!-- Textarea -->
            <div class="cp-textarea-wrap">
              <textarea
                ref="textareaRef"
                v-model="commentText"
                class="cp-textarea"
                placeholder="Write a comment… type @ to mention someone"
                rows="3"
                @keydown="onKeydown"
                @input="onInput"
              />
            </div>

            <!-- Post button row at bottom -->
            <div class="cp-footer">
              <p class="cp-hint"><i class="pi pi-info-circle" /> Ctrl+Enter to post</p>
              <button class="cp-post-btn" :disabled="!commentText.trim()" @click="submit">
                <i class="pi pi-send" />
                Post
              </button>
            </div>
          </div>
        </div>
      </template>

      <!-- VIEW COMMENTS -->
      <template v-if="panel === 'view'">
        <div class="cp-head">
          <div class="cp-head-left">
            <i class="pi pi-comments" style="font-size: 13px; color: #6366f1" />
            <span class="cp-head-name">Comments</span>
          </div>
          <button class="cp-close" @click="closePanel"><i class="pi pi-times" /></button>
        </div>

        <div class="cp-body">
          <!-- Search bar -->
          <div v-if="comments.length" class="cp-search-bar">
            <i class="pi pi-search cp-search-icon" />
            <input
              v-model="commentSearch"
              type="text"
              class="cp-search-input"
              placeholder="Search comments…"
            />
            <button v-if="commentSearch" class="cp-search-clear" @click="commentSearch = ''">
              <i class="pi pi-times" />
            </button>
          </div>

          <!-- Empty state -->
          <div v-if="!comments.length" class="cp-empty">
            <div class="cp-empty-icon"><i class="pi pi-comments" /></div>
            <div class="cp-empty-title">No comments yet</div>
            <div class="cp-empty-sub">Be the first to add a note.</div>
            <button class="cp-empty-cta" @click="openPanel('add')">
              <i class="pi pi-plus" /> Add Comment
            </button>
          </div>

          <!-- No search results -->
          <div v-else-if="!filteredComments.length" class="cp-empty">
            <div class="cp-empty-icon"><i class="pi pi-search" /></div>
            <div class="cp-empty-title">No matching comments</div>
            <div class="cp-empty-sub">Try a different search term.</div>
          </div>

          <!-- Comment list -->
          <div v-else class="cp-list">
            <div
              v-for="c in filteredComments"
              :key="c.id"
              class="cp-item"
              :class="{ mine: c.author === (currentUser?.name ?? 'You') }"
            >
              <div class="cp-item-header">
                <div
                  class="cp-av"
                  :style="{
                    background: avatarStyle(c.author).bg,
                    color: avatarStyle(c.author).color,
                  }"
                >
                  {{ getInitials(c.author) }}
                </div>
                <div class="cp-item-meta">
                  <div class="cp-item-top-row">
                    <span class="cp-item-author">{{ c.author }}</span>
                    <span v-if="c.author === (currentUser?.name ?? 'You')" class="cp-you-badge">You</span>
                  </div>
                  <span class="cp-item-time">{{ formatTime(c.createdAt) }}</span>
                </div>
              </div>
              <p class="cp-item-text">{{ c.text }}</p>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
/* ── Root ── */
.cb-root {
  border-top: 1px solid #e8edf5;
  padding: 12px 16px 16px;
  min-width: 0;
}

/* ── Header ── */
.cb-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.cb-title {
  font-size: var(--crm-text-lg);
  font-weight: 700;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 6px;
  letter-spacing: normal;
}

.cb-title i {
  font-size: 12px;
  color: #6366f1;
}

.cb-count {
  background: #eef2ff;
  color: #4338ca;
  font-size: 9px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 10px;
}

/* ── Preview ── */
.cb-preview {
  background: #f8faff;
  border: 1px solid #e8edf5;
  border-radius: 8px;
  padding: 8px 10px;
  margin-bottom: 8px;
  min-width: 0;
}

.cb-preview-author {
  font-size: 11px;
  font-weight: 700;
  color: #4f46e5;
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 2px;
}

.cb-preview-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #6366f1;
  flex-shrink: 0;
}

.cb-preview-text {
  font-size: 13px;
  color: #334155;
  line-height: 1.6;
  margin: 0;
  overflow-wrap: anywhere;
  word-break: break-word;
}

/* ── Toggle buttons ── */
.cb-toggle-row {
  display: flex;
  gap: 6px;
}

.cb-toggle {
  flex: 1;
  height: 32px;
  border-radius: 7px;
  border: 1.5px solid #e2e8f0;
  background: #fff;
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.15s;
}

.cb-toggle i {
  font-size: 11px;
}

.cb-toggle:hover {
  background: #f8fafc;
  border-color: #94a3b8;
  color: #334155;
}

.cb-toggle.active {
  background: #eef2ff;
  border-color: #818cf8;
  color: #4338ca;
}

.cb-toggle-badge {
  background: #4338ca;
  color: #fff;
  font-size: 9px;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: 8px;
  min-width: 14px;
  text-align: center;
}

/* ── Comment search ── */
.cp-search-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 8px;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 7px;
  margin-bottom: 8px;
}

.cp-search-icon {
  font-size: 11px;
  color: #94a3b8;
  flex-shrink: 0;
}

.cp-search-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 12px;
  color: #1e293b;
  font-family: inherit;
  min-width: 0;
}

.cp-search-input::placeholder {
  color: #b0bac8;
}

.cp-search-clear {
  width: 16px;
  height: 16px;
  border: none;
  background: #e2e8f0;
  border-radius: 50%;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 8px;
  flex-shrink: 0;
  padding: 0;
  transition: background 0.15s;
}

.cp-search-clear:hover {
  background: #cbd5e1;
}

/* ── Expand panel ── */
.cb-panel {
  overflow: hidden;
  max-height: 0;
  opacity: 0;
  margin-top: 0;
  transition:
    max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    opacity 0.2s ease,
    margin-top 0.2s ease;
}

.cb-panel.open {
  max-height: 1200px;
  opacity: 1;
  margin-top: 10px;
  overflow: visible;
}

/* ── Panel card ── */
.cp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 7px 10px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-bottom: none;
  border-radius: 10px 10px 0 0;
}

.cp-head-left {
  display: flex;
  align-items: center;
  gap: 7px;
}

.cp-avatar {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 8px;
  font-weight: 700;
  flex-shrink: 0;
}

.cp-head-name {
  font-size: 12px;
  font-weight: 700;
  color: #1e293b;
}

.cp-close {
  width: 22px;
  height: 22px;
  border: none;
  background: #eef2ff;
  border-radius: 5px;
  color: #6366f1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 10px;
  transition: background 0.15s;
  flex-shrink: 0;
}

.cp-close:hover {
  background: #e0e7ff;
  color: #4338ca;
}

.cp-body {
  border: 1px solid #e2e8f0;
  border-top: 1px solid #eef0f6;
  border-radius: 0 0 10px 10px;
  background: #fff;
  padding: 10px;
}

/* ── Composer ── */
.cp-composer {
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  overflow: visible;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}

.cp-composer.focused {
  border-color: #818cf8;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

/* Toolbar at the top */
.cp-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px 8px;
  border-bottom: 1px solid #f1f5f9;
  background: #fafbff;
  border-radius: 8px 8px 0 0;
}

.cp-tools {
  display: flex;
  align-items: center;
  gap: 1px;
}

.cp-tool-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  border-radius: 4px;
  color: #64748b;
  font-size: 12px;
  font-family: inherit;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    background 0.12s,
    color 0.12s;
  padding: 0;
}

.cp-tool-btn:hover {
  background: #eef2ff;
  color: #4338ca;
}
.emoji-btn {
  font-size: 13px;
}

.cp-mention-anchor {
  position: relative;
  display: inline-flex;
}

.cp-tool-sep {
  width: 1px;
  height: 12px;
  background: #e2e8f0;
  margin: 0 3px;
  flex-shrink: 0;
}

/* Textarea */
.cp-textarea-wrap {
  position: relative;
}

.cp-textarea {
  width: 100%;
  border: none;
  outline: none;
  resize: none;
  font-size: 13px;
  font-weight: 400;
  color: #1e293b;
  background: #fff;
  padding: 10px 12px 8px;
  line-height: 1.65;
  font-family: inherit;
  display: block;
  box-sizing: border-box;
}

.cp-textarea::placeholder {
  color: #b0bac8;
}

/* @ mention dropdown — appears BELOW the @ trigger */
.cp-mention-list {
  position: fixed;
  top: 0;
  left: 0;
  width: 320px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);
  border: 1px solid #dbe5f0;
  border-radius: 14px;
  box-shadow:
    0 18px 40px rgba(15, 23, 42, 0.14),
    0 2px 10px rgba(15, 23, 42, 0.05);
  z-index: 10020;
  padding: 6px;
  max-height: 280px;
  overflow-y: auto;
  animation: mentionIn 0.15s ease-out;
}

@keyframes mentionIn {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.cp-mention-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
  letter-spacing: normal;
  padding: 6px 10px 8px;
  border-bottom: 1px solid #edf2f7;
  margin-bottom: 4px;
}

.cp-mention-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border-radius: 10px;
  cursor: pointer;
  color: #0f172a;
  transition:
    background 0.12s,
    transform 0.12s,
    box-shadow 0.12s;
}

.cp-mention-item:hover,
.cp-mention-item.selected {
  background: #eef2ff;
  color: #4338ca;
  box-shadow: inset 0 0 0 1px #c7d2fe;
}

.cp-mention-av {
  width: 30px;
  height: 30px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
  flex-shrink: 0;
}

.cp-mention-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.cp-mention-name {
  font-size: 12px;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cp-mention-meta {
  font-size: 10px;
  font-weight: 500;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cp-mention-hint {
  margin-left: auto;
  font-size: 11px;
  color: #94a3b8;
  opacity: 0.75;
  flex-shrink: 0;
}

.cp-mention-item:hover .cp-mention-hint,
.cp-mention-item.selected .cp-mention-hint {
  opacity: 1;
  color: #6366f1;
}

.cp-mention-item:hover .cp-mention-name,
.cp-mention-item.selected .cp-mention-name {
  color: #3730a3;
}

.cp-mention-item:hover .cp-mention-meta,
.cp-mention-item.selected .cp-mention-meta {
  color: #4f46e5;
}

/* Footer row: hint + Post */
.cp-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px 8px;
  border-top: 1px solid #f1f5f9;
  background: #fafbff;
  border-radius: 0 0 8px 8px;
}

.cp-hint {
  margin: 0;
  font-size: 10px;
  color: #c7d0e8;
  display: flex;
  align-items: center;
  gap: 4px;
}

.cp-hint i {
  font-size: 10px;
}

.cp-post-btn {
  height: 28px;
  padding: 0 14px;
  border: none;
  border-radius: 6px;
  background: linear-gradient(135deg, #6366f1, #4f46e5);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  transition:
    opacity 0.15s,
    transform 0.15s,
    box-shadow 0.15s;
  box-shadow: 0 3px 10px rgba(99, 102, 241, 0.3);
}

.cp-post-btn i {
  font-size: 10px;
}

.cp-post-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 5px 14px rgba(99, 102, 241, 0.4);
}

.cp-post-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* ── View list ── */
.cp-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 380px;
  overflow-y: auto;
  padding-right: 2px;
  scrollbar-width: thin;
  scrollbar-color: #e2e8f0 transparent;
}

.cp-item {
  background: #fff;
  border: 1px solid #e8edf5;
  border-radius: 12px;
  padding: 12px 14px;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
  animation: itemIn 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes itemIn {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.cp-item:hover {
  border-color: #c7d0f8;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.07);
}

.cp-item.mine {
  background: linear-gradient(135deg, #f5f3ff, #eef2ff);
  border-color: #c7d0f8;
}

.cp-item-header {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 8px;
}

.cp-av {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;
  border: 2px solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.cp-item-meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.cp-item-top-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.cp-item-author {
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
}

.cp-you-badge {
  font-size: 10px;
  font-weight: 700;
  background: #eef2ff;
  color: #4338ca;
  padding: 1px 6px;
  border-radius: 8px;
}

.cp-item-time {
  font-size: 11px;
  color: #94a3b8;
  font-weight: 400;
}

.cp-item-text {
  font-size: 13px;
  color: #1e293b;
  line-height: 1.65;
  margin: 0;
  padding-left: 44px;
  word-break: break-word;
}

/* ── Empty state ── */
.cp-empty {
  text-align: center;
  padding: 24px 16px 16px;
}

.cp-empty-icon {
  font-size: 28px;
  color: #c7d0e8;
  margin-bottom: 8px;
}

.cp-empty-icon i {
  font-size: 28px;
}

.cp-empty-title {
  font-size: 13px;
  font-weight: 700;
  color: #64748b;
  margin-bottom: 4px;
}

.cp-empty-sub {
  font-size: 11px;
  color: #94a3b8;
  margin-bottom: 14px;
}

.cp-empty-cta {
  height: 30px;
  padding: 0 16px;
  border: 1.5px solid #818cf8;
  background: #eef2ff;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 700;
  color: #4338ca;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  font-family: inherit;
  transition: background 0.15s;
}

.cp-empty-cta:hover {
  background: #e0e7ff;
}
</style>
