<script setup>
import { computed, ref } from 'vue'
import InfoCard from './InfoCard.vue'
import ActivityPanel from './ActivityPanel.vue'
import SubPanel from './SubPanel.vue'
import AddressPanel from './AddressPanel.vue'

const props = defineProps({
  tabs: { type: Array, required: true },
  activeTab: { type: String, default: null },
  fields: { type: Object, required: true },
  record: { type: Object, required: true },
  module: { type: String, default: '' },
})

defineEmits(['update-field', 'update-fields', 'add-activity', 'open-record', 'create-record'])

const activeTabDef = computed(() => props.tabs.find((t) => t.key === props.activeTab))

const tabContentEl = ref(null)
defineExpose({
  resetScroll: () => {
    if (tabContentEl.value) tabContentEl.value.scrollTop = 0
  },
})
</script>

<template>
  <div ref="tabContentEl" class="tab-content">
    <template v-if="activeTabDef">
      <template v-for="panel in activeTabDef.panels" :key="panel.key">
        <!-- fields panel → InfoCard -->
        <InfoCard
          v-if="panel.type === 'fields'"
          :title="panel.title"
          :collapsible="panel.collapsible"
          :default-open="panel.defaultOpen"
          :layout="panel.layout"
          :field-keys="panel.fields"
          :field-defs="fields"
          :record="record"
          :module="module"
          :copy-address="panel.copyAddress"
          @update-field="$emit('update-field', $event)"
          @update-fields="$emit('update-fields', $event)"
        />

        <!-- address panel → Google Maps embed + editable fields -->
        <AddressPanel
          v-else-if="panel.type === 'address'"
          :title="panel.title"
          :collapsible="panel.collapsible"
          :default-open="panel.defaultOpen"
          :field-keys="panel.fields"
          :field-defs="fields"
          :record="record"
          :module="module"
          :copy-address="panel.copyAddress"
          @update-field="$emit('update-field', $event)"
        />

        <!-- activity panel → ActivityPanel -->
        <ActivityPanel
          v-else-if="panel.type === 'activity'"
          :config="panel"
          :record="record"
          @add-activity="$emit('add-activity', $event)"
        />

        <!-- sub-panel → embedded list of related records -->
        <SubPanel
          v-else-if="panel.type === 'subPanel'"
          :panel="panel"
          :record="record"
          @open-record="$emit('open-record', $event)"
          @create-record="$emit('create-record', $event)"
        />

        <!-- custom / unknown panel placeholder -->
        <div v-else class="panel-placeholder">
          <p>{{ panel.title || panel.key }}</p>
        </div>
      </template>

      <div v-if="!activeTabDef.panels.length" class="tab-empty">
        No panels configured for this tab.
      </div>
    </template>
  </div>
</template>

<style scoped>
.tab-content {
  flex: 1;
  overflow-y: auto;
  padding: var(--sp-2);
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  background: var(--crm-bg);
  min-height: 0;
}

.panel-placeholder {
  background: var(--crm-surface);
  border: 1px dashed var(--crm-border);
  border-radius: var(--crm-radius);
  padding: var(--sp-6);
  text-align: center;
  color: var(--crm-text-muted);
  font-size: var(--crm-text-base);
}

.tab-empty {
  text-align: center;
  color: var(--crm-text-muted);
  font-size: var(--crm-text-base);
  padding: var(--sp-10);
}

@media (max-width: 1199px) {
  .tab-content {
    overflow-y: visible;
    flex: none;
  }
}
</style>
