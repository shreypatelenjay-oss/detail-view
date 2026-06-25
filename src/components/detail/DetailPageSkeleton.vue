<template>
  <div class="skeleton-page">
    <!-- App Header -->
    <div class="sk-app-header">
      <div class="sk-header-left">
        <div class="sk-bone sk-logo" />
        <div class="sk-bone sk-search" />
      </div>
      <div class="sk-header-right">
        <div class="sk-bone sk-avatar-sm" />
        <div class="sk-bone sk-name" />
      </div>
    </div>

    <div class="sk-body">
      <!-- Sidebar -->
      <div class="sk-sidebar">
        <div class="sk-bone sk-nav-logo" />
        <div class="sk-bone sk-nav-btn" />
        <div class="sk-bone sk-nav-btn" />
        <div class="sk-bone sk-nav-btn" />
        <div class="sk-bone sk-nav-btn" />
      </div>

      <div class="sk-main">
        <!-- Breadcrumb / DetailHeader -->
        <div class="sk-breadcrumb">
          <div class="sk-breadcrumb-left">
            <div class="sk-bone sk-bc-link" />
            <div class="sk-bone sk-bc-sep" />
            <div class="sk-bone sk-bc-cur" />
          </div>
          <div class="sk-breadcrumb-right">
            <div class="sk-bone sk-nav-pill" />
            <div class="sk-bone sk-btn-sm" />
            <div class="sk-bone sk-btn-sm" />
            <div class="sk-bone sk-icon-btn" />
          </div>
        </div>

        <!-- Stage Bar -->
        <div class="sk-stage-bar">
          <div v-for="i in 5" :key="i" class="sk-stage-node-wrap">
            <div class="sk-bone sk-stage-node" />
            <div class="sk-bone sk-stage-label" />
          </div>
        </div>

        <!-- Tab Bar -->
        <div class="sk-tab-bar">
          <div v-for="i in 3" :key="i" class="sk-bone sk-tab" />
        </div>

        <!-- Three-column body -->
        <div class="sk-columns">
          <!-- Left Panel -->
          <div class="sk-left-panel">
            <!-- Avatar block -->
            <div class="sk-lp-avatar-row">
              <div class="sk-bone sk-avatar" />
              <div class="sk-lp-meta">
                <div class="sk-bone sk-lp-name" />
                <div class="sk-bone sk-lp-tag" />
              </div>
            </div>
            <!-- Action buttons -->
            <div class="sk-lp-actions">
              <div v-for="i in 4" :key="i" class="sk-bone sk-action-btn" />
            </div>
            <!-- About section -->
            <div class="sk-lp-about">
              <div class="sk-bone sk-about-title" />
              <div v-for="i in 5" :key="i" class="sk-lp-field">
                <div class="sk-bone sk-field-label" />
                <div class="sk-bone sk-field-value" />
              </div>
            </div>
          </div>

          <!-- Center Column -->
          <div class="sk-center">
            <div class="sk-card">
              <div class="sk-bone sk-card-title" />
              <div class="sk-card-grid">
                <div v-for="i in 8" :key="i" class="sk-lp-field">
                  <div class="sk-bone sk-field-label" />
                  <div class="sk-bone sk-field-value" />
                </div>
              </div>
            </div>
            <div class="sk-card" style="margin-top: 10px">
              <div class="sk-bone sk-card-title" />
              <div class="sk-card-grid">
                <div v-for="i in 4" :key="i" class="sk-lp-field">
                  <div class="sk-bone sk-field-label" />
                  <div class="sk-bone sk-field-value" />
                </div>
              </div>
            </div>
          </div>

          <!-- Right Panel -->
          <div class="sk-right-panel">
            <div class="sk-rp-box">
              <div class="sk-bone sk-rp-title" />
              <div v-for="i in 3" :key="i" class="sk-rp-row">
                <div class="sk-bone sk-rp-label" />
                <div class="sk-bone sk-rp-val" />
              </div>
            </div>
            <div style="margin-top: 10px; padding: 10px">
              <div class="sk-bone sk-rp-title" style="margin-bottom: 10px" />
              <div v-for="i in 5" :key="i" class="sk-bone sk-mod-item" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ── Shimmer keyframe ─────────────────────────────────────────────────────── */
@keyframes shimmer {
  0% {
    background-position: -600px 0;
  }
  100% {
    background-position: 600px 0;
  }
}

.sk-bone {
  background: linear-gradient(90deg, #e8eaf0 25%, #f4f5f8 50%, #e8eaf0 75%);
  background-size: 1200px 100%;
  animation: shimmer 1.4s infinite linear;
  border-radius: 0.375rem;
  flex-shrink: 0;
}

/* ── Page shell ───────────────────────────────────────────────────────────── */
.skeleton-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: var(--crm-bg);
}

/* ── App Header ───────────────────────────────────────────────────────────── */
.sk-app-header {
  height: var(--crm-header-height);
  background: #0f172a;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--sp-6);
  flex-shrink: 0;
}

.sk-header-left {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
}
.sk-header-right {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
}

.sk-logo {
  width: 2.125rem;
  height: 2.125rem;
  border-radius: var(--crm-radius-lg);
  background: rgba(255, 255, 255, 0.18);
  animation: none;
}
.sk-search {
  width: 15rem;
  height: 2.25rem;
  border-radius: var(--crm-radius-lg);
  background: rgba(255, 255, 255, 0.12);
  animation: none;
}
.sk-avatar-sm {
  width: 2.125rem;
  height: 2.125rem;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  animation: none;
}
.sk-name {
  width: 5rem;
  height: 0.875rem;
  background: rgba(255, 255, 255, 0.18);
  animation: none;
}

/* ── Body ─────────────────────────────────────────────────────────────────── */
.sk-body {
  flex: 1;
  display: flex;
  overflow: hidden;
  min-height: 0;
}

/* ── Sidebar ──────────────────────────────────────────────────────────────── */
.sk-sidebar {
  width: var(--crm-sidebar-width);
  background: var(--crm-surface);
  border-right: 1px solid #eaecf2;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--sp-3) 0 0;
  gap: var(--sp-2);
  flex-shrink: 0;
}

.sk-nav-logo {
  width: 2.125rem;
  height: 2.125rem;
  border-radius: var(--crm-radius-lg);
  margin-bottom: var(--sp-3);
}
.sk-nav-btn {
  width: 2.375rem;
  height: 2.375rem;
  border-radius: var(--crm-radius-lg);
}

/* ── Main ─────────────────────────────────────────────────────────────────── */
.sk-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
  max-width: var(--crm-layout-max);
  width: 100%;
  margin: 0 auto;
}

/* ── Breadcrumb ───────────────────────────────────────────────────────────── */
.sk-breadcrumb {
  height: 2.75rem;
  background: var(--crm-surface);
  border-bottom: 1px solid #eaecf2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--sp-5);
  flex-shrink: 0;
}

.sk-breadcrumb-left {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
}
.sk-breadcrumb-right {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
}

.sk-bc-link {
  width: 3.5rem;
  height: 0.8125rem;
}
.sk-bc-sep {
  width: 0.5rem;
  height: 0.8125rem;
  border-radius: 2px;
}
.sk-bc-cur {
  width: 8.75rem;
  height: 0.8125rem;
}
.sk-nav-pill {
  width: 5rem;
  height: 1.875rem;
  border-radius: 0.4375rem;
}
.sk-btn-sm {
  width: 4.25rem;
  height: 2.125rem;
  border-radius: 0.375rem;
}
.sk-icon-btn {
  width: 2.125rem;
  height: 2.125rem;
  border-radius: 0.375rem;
}

/* ── Stage Bar ────────────────────────────────────────────────────────────── */
.sk-stage-bar {
  min-height: 4rem;
  background: var(--crm-surface);
  border-bottom: 1px solid #eaecf2;
  display: flex;
  align-items: center;
  padding: 0 var(--sp-6);
  gap: 1.75rem;
  flex-shrink: 0;
}

.sk-stage-node-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-2);
}
.sk-stage-node {
  width: 1.625rem;
  height: 1.625rem;
  border-radius: 50%;
}
.sk-stage-label {
  width: 4rem;
  height: 0.6875rem;
}

/* ── Tab Bar ──────────────────────────────────────────────────────────────── */
.sk-tab-bar {
  height: 2.625rem;
  background: var(--crm-surface);
  border-bottom: 1px solid #eaecf2;
  display: flex;
  align-items: center;
  padding: 0 var(--sp-4);
  gap: var(--sp-2);
  flex-shrink: 0;
}

.sk-tab {
  width: 4.5rem;
  height: 1.625rem;
  border-radius: 0.375rem;
}

/* ── Three columns — CSS Grid ─────────────────────────────────────────────── */
.sk-columns {
  flex: 1;
  display: grid;
  grid-template-columns: 250px 1fr 300px;
  grid-template-areas: 'left center right';
  overflow: hidden;
  min-height: 0;
}

/* ── Left Panel ───────────────────────────────────────────────────────────── */
.sk-left-panel {
  grid-area: left;
  min-width: 0;
  border-right: 1px solid #eaecf2;
  background: var(--crm-surface);
  padding: var(--sp-3) var(--sp-4);
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  overflow: hidden;
}

.sk-lp-avatar-row {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
}
.sk-avatar {
  width: 3.5rem;
  height: 3.5rem;
  border-radius: var(--crm-radius-lg);
  flex-shrink: 0;
}
.sk-lp-meta {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  flex: 1;
}
.sk-lp-name {
  width: 7.5rem;
  height: 1.125rem;
}
.sk-lp-tag {
  width: 5rem;
  height: 1.25rem;
  border-radius: var(--crm-radius-full);
}

.sk-lp-actions {
  display: flex;
  gap: var(--sp-2);
}
.sk-action-btn {
  flex: 1;
  height: 2.25rem;
  border-radius: var(--crm-radius);
}

.sk-lp-about {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  padding-top: var(--sp-1);
}
.sk-about-title {
  width: 6.875rem;
  height: 0.875rem;
}

.sk-lp-field {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}
.sk-field-label {
  width: 4.5rem;
  height: 0.6875rem;
}
.sk-field-value {
  width: 8.75rem;
  height: 0.875rem;
}

/* ── Center ───────────────────────────────────────────────────────────────── */
.sk-center {
  grid-area: center;
  background: var(--crm-bg);
  padding: var(--sp-3);
  overflow: hidden;
  min-width: 0;
}

.sk-card {
  background: var(--crm-surface);
  border-radius: var(--crm-radius-lg);
  padding: var(--sp-4) var(--sp-5);
}

.sk-card-title {
  width: 8.75rem;
  height: 0.875rem;
  margin-bottom: var(--sp-4);
}

.sk-card-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.125rem var(--sp-3);
}

/* ── Right Panel ──────────────────────────────────────────────────────────── */
.sk-right-panel {
  grid-area: right;
  min-width: 0;
  border-left: 1px solid #eaecf2;
  background: var(--crm-surface);
  overflow: hidden;
}

.sk-rp-box {
  border: 1px solid var(--crm-border);
  border-radius: var(--crm-radius-lg);
  margin: var(--sp-3);
  overflow: hidden;
}

.sk-rp-title {
  width: 6.25rem;
  height: 0.75rem;
  margin: var(--sp-3) var(--sp-3) var(--sp-2);
}

.sk-rp-row {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  padding: var(--sp-2) var(--sp-3);
  border-top: 1px solid #f1f5f9;
}

.sk-rp-label {
  width: 4.375rem;
  height: 0.625rem;
}
.sk-rp-val {
  width: 8.125rem;
  height: 0.8125rem;
}

.sk-mod-item {
  width: 100%;
  height: 2.75rem;
  border-radius: var(--crm-radius-lg);
  margin-bottom: var(--sp-2);
}

/* ── Responsive ───────────────────────────────────────────────────────────── */
@media (max-width: 1199px) {
  .sk-columns {
    grid-template-columns: 250px 1fr;
    grid-template-areas:
      'left center'
      'left right';
  }
}

@media (max-width: 767px) {
  .sk-sidebar {
    display: none;
  }

  .sk-columns {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr auto;
    grid-template-areas:
      'left'
      'center'
      'right';
    overflow-y: auto;
  }

  .sk-left-panel {
    border-right: none;
    border-bottom: 1px solid #eaecf2;
  }

  .sk-right-panel {
    border-left: none;
    border-top: 1px solid #eaecf2;
  }
}
</style>
