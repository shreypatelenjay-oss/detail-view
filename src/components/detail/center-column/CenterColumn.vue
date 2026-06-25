<script setup>
import { ref } from 'vue'
import TabBar from './TabBar.vue'
import TabContent from './tab-panels/TabContent.vue'

const props = defineProps({
  config: { type: Object, required: true },
  record: { type: Object, required: true },
  activeTab: { type: String, default: null },
})

defineEmits(['set-tab', 'update-field', 'update-fields', 'add-activity'])

const tabContentRef = ref(null)
defineExpose({ resetScroll: () => tabContentRef.value?.resetScroll() })
</script>

<template>
  <div class="center-column">
    <TabBar :tabs="config.tabs" :active="activeTab" @select="$emit('set-tab', $event)" />

    <TabContent
      ref="tabContentRef"
      :tabs="config.tabs"
      :active-tab="activeTab"
      :fields="config.fields"
      :record="record"
      :module="config.module"
      @update-field="$emit('update-field', $event.key, $event.value)"
      @update-fields="$emit('update-fields', $event)"
      @add-activity="$emit('add-activity', $event)"
    />
  </div>
</template>

<style scoped>
.center-column {
  grid-area: center;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
  background: var(--crm-bg);
}

@media (max-width: 1199px) {
  .center-column {
    overflow: visible;
  }
}
</style>
