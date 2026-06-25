<script setup>
defineProps({
  comments: { type: Array, default: () => [] },
})

function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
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
</script>

<template>
  <div class="comment-list">
    <div v-if="!comments.length" class="comment-empty">No comments yet.</div>

    <div
      v-for="comment in comments"
      :key="comment.id"
      class="comment-item"
      :class="{ 'is-ai': comment.source === 'ai_call_summary' }"
    >
      <div class="comment-avatar">
        <span v-if="comment.source === 'ai_call_summary'" class="avatar-ai">AI</span>
        <span v-else class="avatar-manual">{{ getInitials(comment.author) }}</span>
      </div>
      <div class="comment-content">
        <div class="comment-meta">
          <span class="comment-author">{{ comment.author }}</span>
          <span class="comment-date">{{ formatDate(comment.createdAt) }}</span>
        </div>
        <p class="comment-text">{{ comment.text }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.comment-list {
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 240px;
  overflow-y: auto;
}

.comment-empty {
  font-size: 12px;
  color: var(--crm-text-muted);
  text-align: center;
  padding: 12px 0;
}

.comment-item {
  display: flex;
  gap: 8px;
  align-items: flex-start;
}

.comment-item.is-ai .comment-text {
  background: var(--crm-info-light);
  border-left: 3px solid var(--crm-info);
  padding: 6px 8px;
  border-radius: 0 var(--crm-radius-sm) var(--crm-radius-sm) 0;
  margin: 0;
}

.comment-avatar {
  flex-shrink: 0;
}

.avatar-manual,
.avatar-ai {
  width: 28px;
  height: 28px;
  border-radius: var(--crm-radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 600;
}

.avatar-manual {
  background: var(--crm-accent-light);
  color: var(--crm-accent);
}

.avatar-ai {
  background: var(--crm-info-light);
  color: var(--crm-info);
}

.comment-content {
  flex: 1;
  min-width: 0;
}

.comment-meta {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-bottom: 3px;
}

.comment-author {
  font-size: 12px;
  font-weight: 700;
  color: #1e293b;
}

.comment-date {
  font-size: 11px;
  color: var(--crm-text-muted);
}

.comment-text {
  margin: 0;
  font-size: 12px;
  color: var(--crm-text-primary);
  line-height: 1.5;
}
</style>
