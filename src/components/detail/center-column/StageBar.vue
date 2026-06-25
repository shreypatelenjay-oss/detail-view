<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  stages: { type: Array, required: true },
  current: { type: String, default: null },
  closedLost: { type: Boolean, default: false },
})

const emit = defineEmits(['select'])

const currentIndex = computed(() => props.stages.findIndex((s) => s.key === props.current))

// ── Roving tabindex (keyboard navigation) ────────────────────────────────────
// Only one stage button is in the tab order at a time; arrow keys move focus
// between them. This turns N tab stops into a single one with arrow-key nav.
const stepRefs = ref([])
const rovingIndex = ref(0)

// Keep the tab stop on the current stage so Tab lands where the deal is.
watch(
  currentIndex,
  (ci) => {
    rovingIndex.value = ci >= 0 ? ci : 0
  },
  { immediate: true },
)

function focusStep(index) {
  rovingIndex.value = index
  nextTick(() => stepRefs.value[index]?.focus())
}

function onKeydown(event) {
  const count = props.stages.length
  if (!count) return
  let next
  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowDown':
      next = (rovingIndex.value + 1) % count
      break
    case 'ArrowLeft':
    case 'ArrowUp':
      next = (rovingIndex.value - 1 + count) % count
      break
    case 'Home':
      next = 0
      break
    case 'End':
      next = count - 1
      break
    default:
      return
  }
  event.preventDefault()
  focusStep(next)
}

function onSelect(index, key) {
  rovingIndex.value = index
  emit('select', key)
}

function nodeClass(index) {
  if (props.closedLost) return 'lost'
  if (index < currentIndex.value) return 'completed'
  if (index === currentIndex.value) return 'current'
  return 'upcoming'
}

// ── Horizontal scroll controls ───────────────────────────────────────────────
// Every stage shrinks to share the available width, so the whole pipeline stays
// visible without scrolling in the common case. Only when the stages can't fit
// even shrunk does the timeline scroll and the flanking nav buttons appear.
// `scrollable` is driven by *measured* overflow — never by stage count — so the
// buttons never show while every stage is already on screen.
const timelineEl = ref(null)
const scrollable = ref(false)
const canScrollLeft = ref(false)
const canScrollRight = ref(false)

function updateScrollState() {
  const el = timelineEl.value
  if (!el) {
    scrollable.value = false
    canScrollLeft.value = false
    canScrollRight.value = false
    return
  }
  // 1px tolerance avoids buttons flickering on sub-pixel scroll widths.
  const maxScroll = el.scrollWidth - el.clientWidth
  scrollable.value = maxScroll > 1
  canScrollLeft.value = el.scrollLeft > 1
  canScrollRight.value = el.scrollLeft < maxScroll - 1
}

function scrollByStep(direction) {
  const el = timelineEl.value
  if (!el) return
  // Scroll by ~80% of the visible width so a couple of nodes stay in view as
  // an anchor between pages.
  el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: 'smooth' })
}

// Bring the current stage into view so the user lands on where the deal is,
// rather than at the start of an off-screen pipeline.
function centerCurrentStep() {
  const el = timelineEl.value
  if (!el || currentIndex.value < 0) return
  const step = el.children[currentIndex.value]
  step?.scrollIntoView({ inline: 'center', block: 'nearest' })
}

let resizeObserver = null

onMounted(() => {
  if (timelineEl.value) {
    resizeObserver = new ResizeObserver(updateScrollState)
    resizeObserver.observe(timelineEl.value)
  }
  updateScrollState()
  nextTick(() => {
    if (scrollable.value) centerCurrentStep()
  })
})

// Re-center when the deal advances to a stage that may be out of view.
watch(currentIndex, async () => {
  await nextTick()
  if (scrollable.value) centerCurrentStep()
})

onBeforeUnmount(() => resizeObserver?.disconnect())
</script>

<template>
  <div
    class="stage-bar-wrap"
    :class="{
      'is-scrollable': scrollable,
      'can-scroll-left': canScrollLeft,
      'can-scroll-right': canScrollRight,
    }"
  >
    <button
      v-if="scrollable"
      type="button"
      class="stage-scroll-btn stage-scroll-btn--left"
      aria-label="Scroll stages left"
      :disabled="!canScrollLeft"
      @click="scrollByStep(-1)"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M10 3.5L5.5 8L10 12.5"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>
    <div class="stage-bar" role="group" aria-label="Pipeline stages">
      <div ref="timelineEl" class="stage-timeline" @scroll="updateScrollState" @keydown="onKeydown">
        <button
          v-for="(stage, index) in stages"
          :key="stage.key"
          :ref="(el) => (stepRefs[index] = el)"
          class="stage-step"
          :class="{ 'is-current': index === currentIndex }"
          :disabled="closedLost"
          :tabindex="index === rovingIndex ? 0 : -1"
          :aria-label="`${stage.label} stage${index === currentIndex ? ' (current)' : ''}`"
          :aria-current="index === currentIndex && !closedLost ? 'step' : undefined"
          @click="onSelect(index, stage.key)"
        >
          <!-- Node row: connector lines flank the node so the track always runs
               node-to-node. The first step's leading line and the last step's
               trailing line are collapsed (no flex slot), so the end nodes hug
               the bar edges — the track spreads edge-to-edge with no dead space.
               The end labels are aligned inward (see CSS) so they don't clip. -->
          <div class="stage-track">
            <span
              class="stage-line"
              :class="{ hidden: index === 0, filled: !closedLost && index <= currentIndex }"
              aria-hidden="true"
            />
            <span class="stage-node" :class="nodeClass(index)">
              <svg
                v-if="!closedLost && index < currentIndex"
                width="11"
                height="11"
                viewBox="0 0 11 11"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 5.5L4.5 8L9 3"
                  stroke="white"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                ></path>
              </svg>
              <span v-else class="stage-dot" />
            </span>
            <span
              class="stage-line"
              :class="{
                hidden: index === stages.length - 1,
                filled: !closedLost && index < currentIndex,
              }"
              aria-hidden="true"
            />
          </div>
          <span
            class="stage-node-label"
            :class="nodeClass(index)"
            :title="stage.label"
            aria-hidden="true"
            >{{ stage.label }}</span
          >
        </button>
      </div>
    </div>
    <button
      v-if="scrollable"
      type="button"
      class="stage-scroll-btn stage-scroll-btn--right"
      aria-label="Scroll stages right"
      :disabled="!canScrollRight"
      @click="scrollByStep(1)"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M6 3.5L10.5 8L6 12.5"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.stage-bar-wrap {
  display: flex;
  align-items: center;
  overflow: hidden;
  background: var(--crm-surface);
  border-bottom: 1px solid #e2e8f0;
  flex-shrink: 0;
}

/* Every stage always fits the available width — no horizontal scrolling. */
.stage-bar {
  flex: 1;
  min-width: 0;
  min-height: 3rem;
  display: flex;
  align-items: center;
  padding: var(--sp-1) var(--sp-3);
  overflow: hidden;
}

.stage-timeline {
  display: flex;
  align-items: stretch;
  width: 100%;
}

/* ── Scrollable mode (overflow fallback) ──────────────────────────────────────
   Only reached when there are so many stages they can't fit even shrunk. The
   timeline then scrolls horizontally, driven by the flanking nav buttons. */
.stage-bar-wrap.is-scrollable .stage-timeline {
  overflow-x: auto;
  scroll-behavior: smooth;
  scrollbar-width: none; /* nav buttons replace the scrollbar */
}

.stage-bar-wrap.is-scrollable .stage-timeline::-webkit-scrollbar {
  display: none;
}

.stage-scroll-btn {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.75rem;
  height: 1.75rem;
  margin: 0 0.25rem;
  border: 1px solid #d7dbe4;
  border-radius: 50%;
  background: var(--crm-surface);
  color: #475569;
  cursor: pointer;
  transition:
    background 0.15s,
    color 0.15s,
    box-shadow 0.15s,
    opacity 0.15s;
}

.stage-scroll-btn:hover:not(:disabled) {
  background: #f1f5f9;
  color: #1e293b;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12);
}

.stage-scroll-btn:focus-visible {
  outline: 2px solid var(--crm-accent);
  outline-offset: 2px;
}

.stage-scroll-btn:disabled {
  opacity: 0.35;
  cursor: default;
}

.stage-step {
  /* Minimum readable width per step — enough for a node + short label.
     When stage count × 70px exceeds the bar's available width the timeline
     overflows and the scroll controls appear automatically. px (not rem) keeps
     this font-size-independent so zoom / system font-size don't shift the
     threshold unexpectedly. */
  flex: 1 1 0;
  min-width: 150px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
  /* No horizontal padding: adjacent steps' connector lines must touch so the
     track reads as one continuous line instead of gapped segments. */
  padding: 0.125rem 0;
  border-radius: var(--crm-radius);
  border: none;
  background: transparent;
  font-family: inherit;
  transition: background 0.15s;
  cursor: pointer;
}

/* First and last steps are half the width of middle steps — their node sits
   flush at the bar edge so no empty space appears before/after the pipeline. */
.stage-step:first-child,
.stage-step:last-child {
  min-width: 75px;
  flex-grow: 0.5;
}

.stage-step:first-child {
  align-items: flex-start;
}
.stage-step:first-child .stage-node-label {
  text-align: left;
}
.stage-step:last-child {
  align-items: flex-end;
}
.stage-step:last-child .stage-node-label {
  text-align: right;
}

.stage-step:focus-visible {
  outline: 2px solid var(--crm-accent);
  outline-offset: 2px;
}

.stage-step:disabled {
  cursor: not-allowed;
}

/* Node + flanking connector lines */
.stage-track {
  display: flex;
  align-items: center;
  width: 100%;
}

.stage-line {
  flex: 1;
  height: 3px;
  min-width: 0.4rem;
  border-radius: 3px;
  background: #e2e8f0;
  transition: background 0.15s;
}

.stage-line.filled {
  background: #16a34a;
}

/* Outer lines on first/last steps take no space — nodes sit flush at bar edges. */
.stage-line.hidden {
  flex: 0 0 0;
  min-width: 0;
  visibility: hidden;
}

.stage-node {
  width: 1.625rem;
  height: 1.625rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin: 0 0.25rem;
  border: 2.5px solid transparent;
  transition:
    box-shadow 0.18s,
    transform 0.18s,
    background 0.15s;
}

.stage-node.completed {
  background: #16a34a;
  border-color: #16a34a;
  color: var(--crm-text-inverse);
}

.stage-step:not(:disabled) .stage-node.completed:hover {
  background: #15803d;
  border-color: #15803d;
  box-shadow: 0 0 0 4px rgba(22, 163, 74, 0.18);
  transform: scale(1.12);
}

.stage-node.current {
  background: var(--crm-accent);
  border-color: var(--crm-accent);
  color: var(--crm-text-inverse);
  box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.15);
}

.stage-step:not(:disabled) .stage-node.current:hover {
  background: var(--crm-accent-hover);
  border-color: var(--crm-accent-hover);
  box-shadow: 0 0 0 6px rgba(79, 70, 229, 0.2);
  transform: scale(1.12);
}

.stage-node.upcoming {
  background: var(--crm-surface);
  border-color: #cbd5e1;
  color: #94a3b8;
}

.stage-step:not(:disabled) .stage-node.upcoming:hover {
  background: #f1f5f9;
  border-color: #94a3b8;
  color: #475569;
  box-shadow: 0 0 0 4px rgba(148, 163, 184, 0.15);
  transform: scale(1.12);
}

.stage-node-label {
  max-width: 100%;
  font-size: var(--crm-text-sm);
  font-weight: var(--crm-fw-semi);
  letter-spacing: 0.2px;
  line-height: 1.25;
  text-align: center;
  /* Wrap long labels onto a second line, but clamp to two lines so a label can
     never grow the bar tall enough to spill over the tab strip below it. */
  white-space: normal;
  overflow-wrap: break-word;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 0.15s;
}

.stage-node-label.completed {
  color: #15803d;
}
.stage-node-label.current {
  color: var(--crm-accent);
}
.stage-node-label.upcoming {
  color: #64748b;
}
.stage-node-label.lost {
  color: #cbd5e1;
}

.stage-step:hover:not(:disabled) .stage-node-label.upcoming {
  color: #475569;
}

.stage-node.lost {
  background: #f1f5f9;
  border-color: #e2e8f0;
  color: #cbd5e1;
}

.stage-dot {
  width: 0.4375rem;
  height: 0.4375rem;
  border-radius: 50%;
  background: currentColor;
}

/* ── Responsive: scale the pipeline down so nodes and labels stay compact on
   narrower viewports ──────────────────────────────────────────────────────── */
@media (max-width: 1199px) {
  .stage-bar {
    min-height: 3.25rem;
    padding: var(--sp-1) var(--sp-2);
  }
  .stage-node {
    width: 1.5rem;
    height: 1.5rem;
  }
}

@media (max-width: 767px) {
  .stage-bar {
    padding: var(--sp-1);
  }
  .stage-step {
    gap: 0.2rem;
  }
  .stage-node {
    width: 1.375rem;
    height: 1.375rem;
    margin: 0 0.125rem;
  }
  .stage-node-label {
    font-size: var(--crm-text-xs);
  }
  .stage-line {
    min-width: 0.3rem;
  }
}

/* ── Touch-friendly scroll support for mobile ───────────────────────────────────
   Enables momentum scrolling on iOS and smooth touch scrolling on Android */
@supports (-webkit-touch-callout: none) {
  .stage-bar-wrap.is-scrollable .stage-timeline {
    -webkit-overflow-scrolling: touch;
  }
}

/* ── Visual fade indicators for scrollable content ───────────────────────────────
   Shows gradient edges when content can be scrolled, providing visual affordance */
.stage-bar-wrap.is-scrollable {
  position: relative;
}

.stage-bar-wrap.is-scrollable::before,
.stage-bar-wrap.is-scrollable::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  width: 24px;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s ease;
  z-index: 1;
}

.stage-bar-wrap.is-scrollable::before {
  left: 0;
  background: linear-gradient(to right, var(--crm-surface), transparent);
}

.stage-bar-wrap.is-scrollable::after {
  right: 0;
  background: linear-gradient(to left, var(--crm-surface), transparent);
}

/* Show fade when scrollable and can scroll in that direction */
.stage-bar-wrap.is-scrollable.can-scroll-left::before {
  opacity: 1;
}

.stage-bar-wrap.is-scrollable.can-scroll-right::after {
  opacity: 1;
}

/* ── Scroll button enhancements for better visibility ────────────────────────────
   Add subtle shadows to buttons when scrollable to improve discoverability */
.stage-bar-wrap.is-scrollable .stage-scroll-btn {
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

/* ── Reduced motion support ───────────────────────────────────────────────────
   Respect user preference for reduced motion */
@media (prefers-reduced-motion: reduce) {
  .stage-bar-wrap.is-scrollable .stage-timeline,
  .stage-scroll-btn {
    scroll-behavior: auto;
    transition: none;
  }
}

/* ── High contrast mode support ────────────────────────────────────────────────
   Ensure visibility in high contrast mode */
@media (prefers-contrast: high) {
  .stage-bar-wrap {
    border-bottom: 2px solid #000;
  }
  .stage-line {
    border: 1px solid #000;
  }
  .stage-node {
    border-width: 3px;
  }
}
</style>
