<script setup>
import { ref, computed } from 'vue'
import { usePermissions } from '../../../composables/usePermissions.js'
import AvatarBlock from './AvatarBlock.vue'
import AboutPanel from './AboutPanel.vue'
import CommentBox from './CommentBox.vue'

const props = defineProps({
  config: { type: Object, required: true },
  fields: { type: Object, required: true },
  record: { type: Object, required: true },
  recordTitle: { type: String, default: '' },
  titleFields: { type: Array, default: () => [] },
  moduleLabel: { type: String, default: 'Record' },
  module: { type: String, default: '' },
  comments: { type: Array, default: () => [] },
})

defineEmits([
  'update-field',
  'update-fields',
  'set-inline-panel',
  'open-drawer',
  'add-comment',
])

// Quick-action icons (call / sms / whatsapp / email) shown inline on the
// phone/email About fields — gated by the same per-module action permissions
// the old action-button row used.
const { canAction } = usePermissions()
const allowedActions = computed(() =>
  (props.config.actionButtons ?? []).filter((key) => canAction(props.module, key))
)

const lpScrollEl = ref(null)
defineExpose({
  resetScroll: () => {
    if (lpScrollEl.value) lpScrollEl.value.scrollTop = 0
  },
})
</script>

<template>
  <aside class="left-panel">
    <div ref="lpScrollEl" class="lp-scroll">
      <AvatarBlock
        :record="record"
        :avatar-field="config.avatarField"
        :title="recordTitle"
        :title-fields="titleFields"
        :fields="fields"
        :show-tags="config.showTags"
        @open-drawer="$emit('open-drawer', $event)"
        @update-field="$emit('update-field', $event.key, $event.value)"
        @update-fields="$emit('update-fields', $event)"
      />

      <AboutPanel
        :fields="fields"
        :field-keys="config.aboutFields"
        :record="record"
        :module-label="moduleLabel"
        :actions="allowedActions"
        @update-field="$emit('update-field', $event.key, $event.value)"
        @update-fields="$emit('update-fields', $event)"
        @action="$emit('set-inline-panel', $event)"
      />

      <CommentBox
        v-if="config.showComments"
        :comments="comments"
        @add="$emit('add-comment', $event)"
      />
    </div>
  </aside>
</template>

<style scoped>
.left-panel {
  grid-area: left;
  min-width: 0;
  border-right: 1px solid #e2e8f0;
  background: var(--crm-surface);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.lp-scroll {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
  padding-bottom: var(--sp-4);
}

@media (max-width: 767px) {
  .left-panel {
    overflow: visible;
    border-right: none;
    border-bottom: 1px solid #eaecf2;
  }
  .lp-scroll {
    overflow-y: visible;
    flex: none;
  }
}
</style>
