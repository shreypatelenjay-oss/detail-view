// ── Stress-test scaffolding ──────────────────────────────────────────────
// 12 extra tabs, each with 12 panels (144 panels total), generated so the
// detail UI can be exercised under a worst-case tab/panel count. Panels reuse
// the existing field registry (cycled), so every field renders real data from
// records like bug_007. All panels open by default.
const STRESS_TAB_DEFS = [
  { key: 'diagnostics', label: 'Diagnostics' },
  { key: 'telemetry', label: 'Telemetry' },
  { key: 'logs', label: 'Logs' },
  { key: 'metrics', label: 'Metrics' },
  { key: 'network', label: 'Network' },
  { key: 'storage', label: 'Storage' },
  { key: 'security', label: 'Security' },
  { key: 'accessibility', label: 'Accessibility' },
  { key: 'localization', label: 'Localization' },
  { key: 'build_info', label: 'Build Info' },
  { key: 'dependencies', label: 'Dependencies' },
  { key: 'release', label: 'Release' },
]

// Field keys cycled across the generated panels (all defined in the registry
// below and populated on the bug records).
const STRESS_FIELD_POOL = [
  'bugType',
  'severity',
  'priority',
  'bugStatus',
  'module',
  'component',
  'version',
  'environment',
  'reportedBy',
  'assignee',
  'reportedDate',
  'dueDate',
  'sprint',
  'browser',
  'os',
  'deviceType',
  'screenResolution',
  'appBuild',
  'apiVersion',
  'rootCause',
  'fixVersion',
  'resolvedBy',
  'resolvedDate',
  'qaVerifiedBy',
  'prLink',
  'timeSpent',
  'reopenCount',
  'description',
]

function buildStressTabs() {
  const PANELS_PER_TAB = 12
  const FIELDS_PER_PANEL = 6
  return STRESS_TAB_DEFS.map((tab) => ({
    key: tab.key,
    label: tab.label,
    panels: Array.from({ length: PANELS_PER_TAB }, (_, p) => {
      const fields = Array.from(
        { length: FIELDS_PER_PANEL },
        (_, f) => STRESS_FIELD_POOL[(p * FIELDS_PER_PANEL + f) % STRESS_FIELD_POOL.length]
      )
      return {
        key: `${tab.key}_panel_${p + 1}`,
        type: 'fields',
        title: `${tab.label} · Section ${p + 1}`,
        collapsible: true,
        defaultOpen: true,
        layout: p % 2 === 0 ? 'grid-2' : 'grid-1',
        fields,
      }
    }),
  }))
}

/** @type {import('../configTypes.js').ModuleConfig} */
export const bugsDetailConfig = {
  // ── Module Identity ────────────────────────────────────────────────────
  module: 'bugs',
  moduleLabel: 'Bug',
  pluralLabel: 'Bugs',
  recordLabelField: 'title',

  // ── Left Panel ─────────────────────────────────────────────────────────
  leftPanel: {
    avatarField: 'title',
    aboutFields: ['bugCode', 'severity', 'priority', 'assignee', 'reportedBy', 'bugStatus'],
    actionButtons: ['email', 'call', 'sms'],
    showTags: true,
    showComments: true,
    showCheckin: true,
  },

  // ── Stage Bar (10 statuses — scaling test case) ──────────────────────────
  stages: {
    enabled: true,
    items: [
      { key: 'assigned', label: 'Assigned', celebrate: false, fields: ['assignee', 'sprint'] },
      { key: 'in_process', label: 'In Process', celebrate: false, fields: ['stepsToReproduce', 'expectedResult', 'actualResult'] },
      { key: 'in_qa', label: 'In QA', celebrate: false, fields: ['qaVerifiedBy'] },
      { key: 'code_review', label: 'Code Review', celebrate: false, fields: ['prLink'] },
      { key: 'code_review2', label: 'Code Review2', celebrate: false, fields: [] },
      { key: 'code_review3', label: 'Code Review3', celebrate: false, fields: [] },
      { key: 'merge_pending', label: 'Merge Pending', celebrate: false, fields: ['rootCause', 'fixVersion'] },
      { key: 'code_merged', label: 'Code Merged', celebrate: false, fields: ['timeSpent'] },
      { key: 'recheck_uat', label: 'Re-check (UAT)', celebrate: false, fields: ['resolvedBy', 'resolvedDate'] },
      { key: 'stage_release', label: 'Stage Release', celebrate: false, fields: [] },
      { key: 'recheck_prod', label: 'Re-check (Prod)', celebrate: false, fields: [] },
      { key: 'closed', label: 'Closed', celebrate: true, fields: [] },
    ],
    celebrationStage: 'closed',
    statusField: 'bugStatus',
    statusMap: {
      assigned: 'Assigned',
      in_process: 'In Process',
      in_qa: 'In QA',
      code_review: 'Code Review',
      code_review2: 'Code Review2',
      code_review3: 'Code Review3',
      merge_pending: 'Merge Pending',
      code_merged: 'Code Merged',
      recheck_uat: 'Re-check (UAT)',
      stage_release: 'Stage Release',
      recheck_prod: 'Re-check (Production)',
      closed: 'Closed',
    },
    closedLostValue: 'Rejected',
    lostReasons: [
      'Cannot reproduce',
      'Works as designed',
      'Duplicate',
      "Won't fix",
      'Not a bug',
      'Obsolete / outdated',
      'Other',
    ],
  },

  // ── Center Tabs ────────────────────────────────────────────────────────
  tabs: [
    {
      key: 'overview',
      label: 'Overview',
      panels: [
        {
          key: 'bug_info',
          type: 'fields',
          title: 'Bug Information',
          collapsible: true,
          defaultOpen: true,
          layout: 'grid-2',
          fields: [
            'bugType',
            'severity',
            'priority',
            'module',
            'component',
            'version',
            'environment',
            'reportedBy',
            'assignee',
            'reportedDate',
            'dueDate',
            'sprint',
          ],
        },
        {
          key: 'bug_details',
          type: 'fields',
          title: 'Details',
          collapsible: true,
          defaultOpen: true,
          layout: 'grid-1',
          fields: ['stepsToReproduce', 'expectedResult', 'actualResult', 'description'],
        },
      ],
    },
    {
      key: 'environment',
      label: 'Environment',
      panels: [
        {
          key: 'env_info',
          type: 'fields',
          title: 'Environment & Device',
          collapsible: true,
          defaultOpen: true,
          layout: 'grid-2',
          fields: ['browser', 'os', 'deviceType', 'screenResolution', 'appBuild', 'apiVersion'],
        },
      ],
    },
    {
      key: 'resolution',
      label: 'Resolution',
      panels: [
        {
          key: 'resolution_info',
          type: 'fields',
          title: 'Resolution',
          collapsible: true,
          defaultOpen: true,
          layout: 'grid-2',
          fields: [
            'rootCause',
            'fixVersion',
            'resolvedBy',
            'resolvedDate',
            'qaVerifiedBy',
            'prLink',
            'timeSpent',
            'reopenCount',
          ],
        },
      ],
    },
    {
      key: 'activities',
      label: 'History',
      panels: [
        {
          key: 'activity_timeline',
          type: 'activity',
          title: 'History',
          collapsible: true,
          defaultOpen: true,
          activityTypes: ['comment', 'task', 'email'],
          subTabs: ['All', 'Comments', 'Status Changes', 'Commits', 'Tasks'],
        },
      ],
    },
  ],

  // ── Right Panel ────────────────────────────────────────────────────────
  rightPanel: {
    quickInsights: {
      showFollowUp: false,
      assignedField: 'assignee',
      assignedLabel: 'Assigned To',
    },
    relatedModules: {
      enabled: true,
      modules: ['tasks', 'documents', 'notes'],
    },
  },

  // ── Field Registry ─────────────────────────────────────────────────────
  fields: {
    title: { label: 'Title', type: 'text', editable: true },
    bugCode: { label: 'Bug ID', type: 'text', editable: false },
    bugType: {
      label: 'Type',
      type: 'select',
      editable: true,
      options: ['Functional', 'UI / UX', 'Performance', 'Security', 'Data', 'Crash', 'Regression'],
    },
    severity: {
      label: 'Severity',
      type: 'select',
      editable: true,
      options: ['Critical', 'Major', 'Minor', 'Trivial'],
    },
    priority: {
      label: 'Priority',
      type: 'select',
      editable: true,
      options: ['P1 - Urgent', 'P2 - High', 'P3 - Medium', 'P4 - Low'],
    },
    bugStatus: {
      label: 'Status',
      type: 'select',
      editable: true,
      options: [
        'Assigned',
        'In Process',
        'In QA',
        'Code Review',
        'Merge Pending',
        'Code Merged',
        'Re-check (UAT)',
        'Stage Release',
        'Re-check (Production)',
        'Closed',
        'Rejected',
      ],
    },
    module: {
      label: 'Module',
      type: 'select',
      editable: true,
      options: [
        'Leads',
        'Contacts',
        'Accounts',
        'Opportunities',
        'Reports',
        'Billing',
        'Auth',
        'Settings',
      ],
    },
    component: { label: 'Component', type: 'text', editable: true },
    version: { label: 'Found in Version', type: 'text', editable: true },
    environment: {
      label: 'Environment',
      type: 'select',
      editable: true,
      options: ['Production', 'Staging', 'UAT', 'Development'],
    },
    reportedBy: { label: 'Reported By', type: 'relate', editable: false },
    assignee: { label: 'Assignee', type: 'relate', editable: true },
    reportedDate: { label: 'Reported Date', type: 'date', editable: false },
    dueDate: { label: 'Due Date', type: 'date', editable: true },
    sprint: { label: 'Sprint', type: 'text', editable: true },

    stepsToReproduce: { label: 'Steps to Reproduce', type: 'textarea', editable: true },
    expectedResult: { label: 'Expected Result', type: 'textarea', editable: true },
    actualResult: { label: 'Actual Result', type: 'textarea', editable: true },
    description: { label: 'Description', type: 'textarea', editable: true },

    browser: { label: 'Browser', type: 'text', editable: true },
    os: { label: 'Operating System', type: 'text', editable: true },
    deviceType: {
      label: 'Device Type',
      type: 'select',
      editable: true,
      options: ['Desktop', 'Laptop', 'Tablet', 'Mobile'],
    },
    screenResolution: { label: 'Screen Resolution', type: 'text', editable: true },
    appBuild: { label: 'App Build', type: 'text', editable: true },
    apiVersion: { label: 'API Version', type: 'text', editable: true },

    rootCause: { label: 'Root Cause', type: 'textarea', editable: true },
    fixVersion: { label: 'Fix Version', type: 'text', editable: true },
    resolvedBy: { label: 'Resolved By', type: 'relate', editable: true },
    resolvedDate: { label: 'Resolved Date', type: 'date', editable: true },
    qaVerifiedBy: { label: 'QA Verified By', type: 'relate', editable: true },
    prLink: { label: 'Pull Request', type: 'url', editable: true },
    timeSpent: { label: 'Time Spent', type: 'text', editable: true },
    reopenCount: { label: 'Reopen Count', type: 'number', editable: false },
  },
}

// Insert the 12 generated stress-test tabs before the History tab so History
// stays last (it is extracted into `historyTab` at config-ingestion time).
{
  const historyIdx = bugsDetailConfig.tabs.findIndex((t) => t.key === 'activities')
  const insertAt = historyIdx < 0 ? bugsDetailConfig.tabs.length : historyIdx
  bugsDetailConfig.tabs.splice(insertAt, 0, ...buildStressTabs())
}
