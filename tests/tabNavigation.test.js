import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { i18n } from '../src/i18n/index.js'
import { moduleConfigs, extractHistoryTab } from '../src/modules/index.js'
import TabBar from '../src/components/detail/center-column/TabBar.vue'
import CenterColumn from '../src/components/detail/center-column/CenterColumn.vue'
import ActivityPanel from '../src/components/detail/center-column/tab-panels/ActivityPanel.vue'

/**
 * History (the activity timeline) is NOT part of the tab navigation. It is a
 * standalone button rendered in its own section before the tab bar. The tab
 * section loads active by default and keeps working unchanged; clicking the
 * History button shows the History content independently of tab state.
 */

describe('history extraction — config contract', () => {
  for (const [module, config] of Object.entries(moduleConfigs)) {
    it(`${module}: History is extracted from tabs into historyTab`, () => {
      // No tab in the bar is the timeline anymore.
      expect(config.tabs.map((t) => t.key)).not.toContain('activities')
      expect(config.tabs.every((t) => !t.panels.some((p) => p.type === 'activity'))).toBe(true)
      // The standalone History view holds the timeline.
      expect(config.historyTab).toBeTruthy()
      expect(config.historyTab.label).toBe('History')
      expect(config.historyTab.panels.some((p) => p.type === 'activity')).toBe(true)
      // The tab section still has content to land on.
      expect(config.tabs.length).toBeGreaterThanOrEqual(1)
    })
  }

  it('leads/contacts/opportunities/bugs default to the Overview tab', () => {
    for (const module of ['leads', 'contacts', 'opportunities', 'bugs']) {
      expect(moduleConfigs[module].tabs[0].key).toBe('overview')
      expect(moduleConfigs[module].tabs[0].label).toBe('Overview')
    }
  })

  it('extractHistoryTab is idempotent and a no-op without a history tab', () => {
    const once = extractHistoryTab(moduleConfigs.leads)
    expect(extractHistoryTab(once)).toBe(once)
    const plain = {
      tabs: [
        { key: 'a', panels: [] },
        { key: 'b', panels: [] },
      ],
    }
    expect(extractHistoryTab(plain)).toBe(plain)
  })
})

describe('TabBar', () => {
  it('renders only data tabs — History is not in the tab list', () => {
    const wrapper = mount(TabBar, { props: { tabs: moduleConfigs.leads.tabs, active: 'overview' } })
    const labels = wrapper.findAll('.tab-btn').map((b) => b.text())
    // History lives in its own drawer, never in the tab bar.
    expect(labels).not.toContain('History')
    // The configured data tabs render, with Overview first and active.
    expect(labels[0]).toBe('Overview')
    expect(wrapper.find('.tab-btn.active').text()).toBe('Overview')
  })
})

describe('TabBar — horizontal scrolling', () => {
  const manyTabs = Array.from({ length: 12 }, (_, i) => ({
    key: `tab_${i}`,
    label: `Tab ${i}`,
    panels: [],
  }))

  // happy-dom has no layout, so overflow is simulated by stubbing the
  // scroller's dimensions and re-firing the scroll handler.
  function fakeOverflow(wrapper, { scrollLeft = 0, scrollWidth = 600, clientWidth = 300 } = {}) {
    const el = wrapper.find('.tab-bar').element
    Object.defineProperty(el, 'scrollWidth', { value: scrollWidth, configurable: true })
    Object.defineProperty(el, 'clientWidth', { value: clientWidth, configurable: true })
    Object.defineProperty(el, 'scrollLeft', {
      value: scrollLeft,
      writable: true,
      configurable: true,
    })
    return wrapper.find('.tab-bar').trigger('scroll')
  }

  it('shows no scroll buttons when the tabs fit', () => {
    const wrapper = mount(TabBar, { props: { tabs: manyTabs, active: 'tab_0' } })
    expect(wrapper.find('.tab-scroll-btn').exists()).toBe(false)
  })

  it('shows both buttons on overflow, left disabled at the start', async () => {
    const wrapper = mount(TabBar, { props: { tabs: manyTabs, active: 'tab_0' } })
    await fakeOverflow(wrapper)
    const buttons = wrapper.findAll('.tab-scroll-btn')
    expect(buttons).toHaveLength(2)
    expect(buttons[0].attributes('disabled')).toBeDefined()
    expect(buttons[1].attributes('disabled')).toBeUndefined()
  })

  it('right button disables once scrolled to the end', async () => {
    const wrapper = mount(TabBar, { props: { tabs: manyTabs, active: 'tab_0' } })
    await fakeOverflow(wrapper, { scrollLeft: 300 })
    const buttons = wrapper.findAll('.tab-scroll-btn')
    expect(buttons[0].attributes('disabled')).toBeUndefined()
    expect(buttons[1].attributes('disabled')).toBeDefined()
  })

  it('clicking the right button scrolls the tab row forward', async () => {
    const wrapper = mount(TabBar, { props: { tabs: manyTabs, active: 'tab_0' } })
    await fakeOverflow(wrapper)
    const el = wrapper.find('.tab-bar').element
    el.scrollBy = vi.fn()
    await wrapper.findAll('.tab-scroll-btn')[1].trigger('click')
    expect(el.scrollBy).toHaveBeenCalledWith({ left: 210, behavior: 'smooth' })
  })
})

describe('CenterColumn — tab section', () => {
  // History is no longer rendered inside CenterColumn — it was redesigned into a
  // standalone drawer (HistoryDrawer) opened from the right panel. CenterColumn
  // now only renders the tab bar and the active tab's content. Synthetic data
  // tabs keep the mount free of field renderers.
  const config = {
    module: 'leads',
    fields: {},
    tabs: [
      { key: 'overview', label: 'Overview', panels: [] },
      { key: 'details', label: 'Details', panels: [] },
    ],
  }
  const record = { activities: [] }

  function mountCenter(extraProps = {}) {
    return mount(CenterColumn, {
      props: { config, record, activeTab: 'overview', ...extraProps },
      global: { plugins: [i18n] },
    })
  }

  it('renders the tab bar with the configured data tabs', () => {
    const wrapper = mountCenter()
    expect(wrapper.findAll('.tab-btn').map((b) => b.text())).toEqual(['Overview', 'Details'])
  })

  it('marks the active tab and never renders a History button', () => {
    const wrapper = mountCenter()
    expect(wrapper.find('.tab-btn.active').text()).toBe('Overview')
    // History is a drawer, not part of the center column.
    expect(wrapper.find('.history-btn').exists()).toBe(false)
  })

  it('clicking a tab emits set-tab with its key', async () => {
    const wrapper = mountCenter()
    await wrapper.findAll('.tab-btn')[1].trigger('click')
    expect(wrapper.emitted('set-tab')).toEqual([['details']])
  })
})

describe('ActivityPanel', () => {
  it('renders the configured History title in its header', () => {
    const panel = moduleConfigs.leads.historyTab.panels[0]
    const wrapper = mount(ActivityPanel, {
      props: { config: panel, record: { activities: [] } },
      global: { plugins: [i18n] },
    })
    expect(wrapper.find('.card-title').text()).toBe('History')
  })
})
