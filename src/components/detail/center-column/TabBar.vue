<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  tabs: { type: Array, required: true },
  active: { type: String, default: null },
})

defineEmits(['select'])

// Tabs render on a single row and overflow horizontally; chevron buttons
// appear only when the row actually overflows.
const scroller = ref(null)
const canScrollLeft = ref(false)
const canScrollRight = ref(false)
// How many tabs are fully off-screen on each side — shown on the chevrons.
const hiddenLeft = ref(0)
const hiddenRight = ref(0)

function updateScrollState() {
  const el = scroller.value
  if (!el) return
  const maxScroll = el.scrollWidth - el.clientWidth
  canScrollLeft.value = el.scrollLeft > 1
  canScrollRight.value = el.scrollLeft < maxScroll - 1

  // Count tabs entirely past each edge of the viewport. The 1px tolerance keeps
  // a hairline sliver from counting as hidden.
  const sc = el.getBoundingClientRect()
  let left = 0
  let right = 0
  for (const btn of el.querySelectorAll('.tab-btn')) {
    const b = btn.getBoundingClientRect()
    if (b.right <= sc.left + 1) left++
    else if (b.left >= sc.right - 1) right++
  }
  hiddenLeft.value = left
  hiddenRight.value = right
}

function scrollTabs(dir) {
  const el = scroller.value
  if (!el) return
  const delta = dir * Math.round(el.clientWidth * 0.7)
  if (typeof el.scrollBy === 'function') el.scrollBy({ left: delta, behavior: 'smooth' })
  else el.scrollLeft += delta
}

let resizeObserver
onMounted(() => {
  updateScrollState()
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(updateScrollState)
    if (scroller.value) resizeObserver.observe(scroller.value)
  }
})
onBeforeUnmount(() => resizeObserver?.disconnect())

watch(
  () => props.tabs,
  () => nextTick(updateScrollState)
)

// Keep the selected tab visible when it changes (e.g. restored state).
watch(
  () => props.active,
  async () => {
    await nextTick()
    scroller.value?.querySelector('.tab-btn.active')?.scrollIntoView?.({
      inline: 'nearest',
      block: 'nearest',
      behavior: 'smooth',
    })
  }
)
</script>

<template>
  <div class="tab-bar-wrap">
    <button
      v-if="canScrollLeft || canScrollRight"
      class="tab-scroll-btn"
      :disabled="!canScrollLeft"
      :aria-label="`Scroll tabs left${hiddenLeft ? ` (${hiddenLeft} hidden)` : ''}`"
      @click="scrollTabs(-1)"
    >
      <i class="pi pi-chevron-left" />
      <span v-if="hiddenLeft" class="tab-scroll-count">{{ hiddenLeft }}</span>
    </button>

    <div ref="scroller" class="tab-bar" role="tablist" @scroll.passive="updateScrollState">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="tab-btn"
        :class="{ active: tab.key === active }"
        role="tab"
        :aria-selected="tab.key === active"
        @click="$emit('select', tab.key)"
      >
        {{ tab.label }}
      </button>
    </div>

    <button
      v-if="canScrollLeft || canScrollRight"
      class="tab-scroll-btn"
      :disabled="!canScrollRight"
      :aria-label="`Scroll tabs right${hiddenRight ? ` (${hiddenRight} hidden)` : ''}`"
      @click="scrollTabs(1)"
    >
      <span v-if="hiddenRight" class="tab-scroll-count">{{ hiddenRight }}</span>
      <i class="pi pi-chevron-right" />
    </button>
  </div>
</template>

<style scoped>
.tab-bar-wrap {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: stretch;
  background: var(--crm-surface);
  border-bottom: 1px solid #e2e8f0;
  flex-shrink: 0;
  min-width: 0;
}

.tab-bar {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-wrap: nowrap;
  align-items: stretch;
  min-height: 2.625rem;
  padding: 0.25rem var(--sp-3) 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.tab-bar::-webkit-scrollbar {
  display: none;
}

.tab-scroll-btn {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  min-width: 2rem;
  padding: 0 0.4rem;
  background: var(--crm-surface);
  border: none;
  color: #64748b;
  cursor: pointer;
  font-family: inherit;
  transition:
    color 0.15s,
    background 0.15s;
}

.tab-scroll-count {
  font-size: var(--crm-text-xs);
  font-weight: var(--crm-fw-semi);
  line-height: 1;
}

.tab-scroll-btn:first-child {
  border-right: 1px solid var(--crm-border);
}

.tab-scroll-btn:last-child {
  border-left: 1px solid var(--crm-border);
}

.tab-scroll-btn:hover:not(:disabled) {
  color: #1e293b;
  background: #f8fafc;
}

.tab-scroll-btn:disabled {
  color: #cbd5e1;
  cursor: default;
}

.tab-scroll-btn .pi {
  font-size: var(--crm-text-sm);
}

.tab-btn {
  display: inline-flex;
  align-items: center;
  min-height: 2.375rem;
  padding: 0 var(--sp-3);
  font-size: var(--crm-text-md);
  background: none;
  border: none;
  border-bottom: 3px solid transparent;
  color: #64748b;
  font-weight: var(--crm-fw-medium);
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.15s;
  font-family: inherit;
}

.tab-btn:hover {
  color: #1e293b;
}

.tab-btn.active {
  color: var(--crm-accent);
  font-weight: var(--crm-fw-semi);
  border-bottom-color: var(--crm-accent);
}
</style>
