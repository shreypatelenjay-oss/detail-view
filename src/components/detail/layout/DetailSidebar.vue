<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { navModules } from '../../../config/appModules.js'

const route = useRoute()
const router = useRouter()

const navItems = computed(() =>
  navModules().map((m) => ({
    key: m.key,
    label: m.pluralLabel,
    icon: `pi ${m.icon}`,
    route: m.routable ? `/${m.key}` : null,
  }))
)

const activeKey = computed(() => route.params.module ?? '')

function navigate(item) {
  if (item.route) router.push(item.route)
}
</script>

<template>
  <!-- Desktop sidebar -->
  <nav class="detail-sidebar">
    <div class="nav-logo">C</div>

    <button
      v-for="item in navItems"
      :key="item.key"
      class="nav-btn"
      :class="{ active: activeKey === item.key, disabled: !item.route }"
      :title="item.label"
      :disabled="!item.route"
      @click="navigate(item)"
    >
      <i :class="item.icon"></i>
    </button>
  </nav>

  <!-- Mobile bottom nav -->
  <nav class="mobile-bottom-nav">
    <button
      v-for="item in navItems"
      :key="item.key"
      class="mobile-nav-btn"
      :class="{ active: activeKey === item.key, disabled: !item.route }"
      :disabled="!item.route"
      @click="navigate(item)"
    >
      <i :class="item.icon"></i>
      <span>{{ item.label }}</span>
    </button>
  </nav>
</template>

<style scoped>
.detail-sidebar {
  width: var(--crm-sidebar-width);
  background: #f8fafc;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: var(--sp-3);
  gap: var(--sp-1);
  flex-shrink: 0;
}

.nav-logo {
  width: 2rem;
  height: 2rem;
  border-radius: var(--crm-radius);
  background: var(--crm-accent);
  box-shadow: 0 2px 8px rgba(79, 70, 229, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--crm-text-inverse);
  font-size: var(--crm-text-md);
  font-weight: 800;
  letter-spacing: -0.5px;
  margin-bottom: var(--sp-3);
  flex-shrink: 0;
}

.nav-btn {
  width: 2.25rem;
  height: 2.25rem;
  border-radius: var(--crm-radius);
  border: none;
  background: transparent;
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    background 0.15s,
    color 0.15s;
  position: relative;
  cursor: pointer;
}

.nav-btn::before {
  content: '';
  position: absolute;
  left: -1px;
  top: 50%;
  transform: translateY(-50%) scaleY(0);
  width: 3px;
  height: 1.125rem;
  background: var(--crm-accent);
  border-radius: 0 3px 3px 0;
  transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.nav-btn.active {
  background: var(--crm-accent-light);
  color: var(--crm-accent);
}

.nav-btn.active::before {
  transform: translateY(-50%) scaleY(1);
}

.nav-btn:hover:not(.active):not(.disabled) {
  background: #eef0f4;
  color: #475569;
}

.nav-btn.disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.nav-btn i {
  font-size: 1rem;
}

@media (max-width: 767px) {
  .detail-sidebar {
    display: none;
  }
}

/* ── Mobile bottom navigation ─────────────────────────────────────────── */
.mobile-bottom-nav {
  display: none;
}

@media (max-width: 767px) {
  .mobile-bottom-nav {
    display: flex;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: 3.5rem;
    background: var(--crm-surface);
    border-top: 1px solid #eaecf2;
    box-shadow: 0 -4px 16px rgba(15, 23, 42, 0.08);
    z-index: 200;
    align-items: stretch;
  }

  .mobile-nav-btn {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    border: none;
    background: transparent;
    color: var(--crm-text-label);
    font-size: 0.5625rem;
    font-weight: var(--crm-fw-semi);
    font-family: var(--crm-font);
    cursor: pointer;
    transition: color 0.15s;
    padding: 0.25rem 0.125rem;
    min-height: 44px;
  }

  .mobile-nav-btn i {
    font-size: 1.125rem;
  }

  .mobile-nav-btn.active {
    color: #4f46e5;
  }

  .mobile-nav-btn.disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
}
</style>
