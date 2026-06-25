<script setup>
import { ref } from 'vue'
import QuickInsights from './QuickInsights.vue'
import RelatedModules from './RelatedModules.vue'

defineProps({
  config: { type: Object, required: true },
  record: { type: Object, required: true },
  users: { type: Array, default: () => [] },
  relatedCounts: { type: Object, default: () => ({}) },
  relatedPreviews: { type: Object, default: () => ({}) },
  hasHistory: { type: Boolean, default: false },
})

defineEmits(['open-drawer', 'open-modal', 'update-followup', 'update-assigned', 'open-history'])

const rightScrollEl = ref(null)
defineExpose({
  resetScroll: () => {
    if (rightScrollEl.value) rightScrollEl.value.scrollTop = 0
  },
})
</script>

<template>
  <aside class="right-panel">
    <div ref="rightScrollEl" class="right-panel-scroll">
      <QuickInsights
        v-if="config.quickInsights?.enabled !== false"
        :record="record"
        :users="users"
        :config="config.quickInsights ?? {}"
        @update-followup="$emit('update-followup', $event)"
        @update-assigned="$emit('update-assigned', $event)"
      />

      <RelatedModules
        v-if="config.relatedModules?.enabled"
        :modules="config.relatedModules.modules"
        :counts="relatedCounts"
        :previews="relatedPreviews"
        :has-history="hasHistory"
        @open-drawer="(name, data) => $emit('open-drawer', name, data)"
        @open-modal="(name, data) => $emit('open-modal', name, data)"
        @open-history="$emit('open-history')"
      />
    </div>
  </aside>
</template>

<style scoped>
.right-panel {
  grid-area: right;
  min-width: 0;
  border-left: 1px solid #e2e8f0;
  background: var(--crm-surface);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}


.right-panel-scroll {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

@media (max-width: 1199px) {
  .right-panel {
    border-left: none;
    border-top: 1px solid #eaecf2;
    overflow: visible;
  }
  .right-panel-scroll {
    overflow-y: visible;
    flex: none;
  }
}
</style>
