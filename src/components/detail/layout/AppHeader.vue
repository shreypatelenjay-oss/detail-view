<script setup>
defineProps({
  companyInitials: { type: String, default: 'SP' },
  userName: { type: String, default: 'Shrey Patel' },
  userInitial: { type: String, default: 'S' },
})
</script>

<template>
  <header class="app-header">
    <div class="hdr-left">
      <div class="hdr-sp">{{ companyInitials }}</div>
      <div class="hdr-search">
        <span>Search anything…</span>
        <i class="pi pi-search hdr-search-icon"></i>
      </div>
    </div>

    <div class="hdr-right">
      <div class="hdr-avatar">{{ userInitial }}</div>
      <span class="hdr-name">{{ userName }}</span>
      <i class="pi pi-chevron-down hdr-caret"></i>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  min-height: var(--crm-header-height);
  background: #0f172a;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.04),
    0 4px 24px rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-4);
  padding: 0 var(--sp-6);
  flex-shrink: 0;
  z-index: 10;
}

.hdr-left {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  flex: 1;
  min-width: 0;
}

.hdr-right {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  flex-shrink: 0;
  color: var(--crm-text-inverse);
}

/* Company/workspace mark — a SOLID brand tile so it reads as a logo, not a
   second user avatar (the round, translucent .hdr-avatar on the right). */
.hdr-sp {
  width: 2.125rem;
  height: 2.125rem;
  border-radius: var(--crm-radius-lg);
  border: none;
  background: var(--crm-accent);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: var(--crm-text-sm);
  font-weight: var(--crm-fw-bold);
  letter-spacing: 0.2px;
  box-shadow: 0 2px 8px rgba(79, 70, 229, 0.4);
  flex-shrink: 0;
}

.hdr-search {
  height: 2.125rem;
  border-radius: var(--crm-radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.07);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--sp-3);
  gap: var(--sp-2);
  max-width: 22rem;
  flex: 1 1 7.5rem;
  transition:
    border-color 0.2s,
    background 0.2s;
  cursor: pointer;
}

.hdr-search:hover {
  border-color: rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.11);
}

.hdr-search span {
  color: rgba(255, 255, 255, 0.55);
  font-size: var(--crm-text-sm);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  letter-spacing: 0.1px;
}

.hdr-avatar {
  width: 2.125rem;
  height: 2.125rem;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
  border: 1.5px solid rgba(255, 255, 255, 0.28);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--crm-text-inverse);
  font-size: var(--crm-text-base);
  font-weight: var(--crm-fw-semi);
  flex-shrink: 0;
}

.hdr-name {
  color: var(--crm-text-inverse);
  font-size: var(--crm-text-base);
  font-weight: var(--crm-fw-bold);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.hdr-caret {
  flex-shrink: 0;
  color: rgba(255, 255, 255, 0.5);
  font-size: var(--crm-text-sm);
}

.hdr-search-icon {
  color: rgba(255, 255, 255, 0.45);
  font-size: var(--crm-text-sm);
}

@media (max-width: 767px) {
  .app-header {
    padding: 0 var(--sp-3);
  }

  .hdr-name {
    display: none;
  }

  .hdr-caret {
    display: none;
  }
}

@media (max-width: 480px) {
  .hdr-search span {
    display: none;
  }

  .hdr-search {
    flex: 0 0 2.5rem;
    justify-content: center;
    padding: 0;
  }
}
</style>
