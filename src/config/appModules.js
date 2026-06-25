import { reactive } from 'vue'

/**
 * App-level module catalog — single source of truth for module identity:
 * label, icon, theme colors, sidebar/nav presence.
 *
 * Backend integration: `setAppModules(window.__DETAIL_BOOT__.modules)`
 * replaces this map at boot time without component changes.
 *
 * @typedef {Object} AppModule
 * @property {string}  key          Module identifier (matches route param + service module name).
 * @property {string}  label        Singular display name (e.g. 'Lead').
 * @property {string}  pluralLabel  Plural display name (e.g. 'Leads').
 * @property {string}  icon         PrimeIcons class (e.g. 'pi-users').
 * @property {string}  color        Foreground color for the icon.
 * @property {string}  bg           Background color for the icon chip.
 * @property {boolean} nav          Whether the module appears in the sidebar nav.
 * @property {number}  [navOrder]   Sort order within the sidebar (ascending).
 * @property {boolean} [routable]   Whether the sidebar entry is clickable (false = disabled placeholder).
 */

/** @type {Record<string, AppModule>} */
export const appModules = reactive({
  leads: {
    key: 'leads',
    label: 'Lead',
    pluralLabel: 'Leads',
    icon: 'pi-users',
    color: '#1d4ed8',
    bg: '#dbeafe',
    nav: true,
    navOrder: 1,
    routable: true,
  },
  contacts: {
    key: 'contacts',
    label: 'Contact',
    pluralLabel: 'Contacts',
    icon: 'pi-address-book',
    color: '#0369a1',
    bg: '#e0f2fe',
    nav: true,
    navOrder: 2,
    routable: true,
  },
  opportunities: {
    key: 'opportunities',
    label: 'Opportunity',
    pluralLabel: 'Opportunities',
    icon: 'pi-briefcase',
    color: '#b45309',
    bg: '#fef3c7',
    nav: true,
    navOrder: 3,
    routable: true,
  },
  accounts: {
    key: 'accounts',
    label: 'Account',
    pluralLabel: 'Accounts',
    icon: 'pi-building',
    color: '#0f766e',
    bg: '#ccfbf1',
    nav: true,
    navOrder: 4,
    routable: true,
  },
  bugs: {
    key: 'bugs',
    label: 'Bug',
    pluralLabel: 'Bugs',
    icon: 'pi-exclamation-triangle',
    color: '#b91c1c',
    bg: '#fee2e2',
    nav: true,
    navOrder: 5,
    routable: true,
  },
  deals: {
    key: 'deals',
    label: 'Deal',
    pluralLabel: 'Deals',
    icon: 'pi-tag',
    color: '#b45309',
    bg: '#fef3c7',
    nav: false,
  },
  tasks: {
    key: 'tasks',
    label: 'Task',
    pluralLabel: 'Tasks',
    icon: 'pi-check-square',
    color: '#15803d',
    bg: '#dcfce7',
    nav: true,
    navOrder: 6,
    routable: false,
  },
  meetings: {
    key: 'meetings',
    label: 'Meeting',
    pluralLabel: 'Meetings',
    icon: 'pi-calendar',
    color: '#0369a1',
    bg: '#e0f2fe',
    nav: true,
    navOrder: 7,
    routable: false,
  },
  notes: {
    key: 'notes',
    label: 'Note',
    pluralLabel: 'Notes',
    icon: 'pi-comments',
    color: '#be185d',
    bg: '#fce7f3',
    nav: false,
  },
  documents: {
    key: 'documents',
    label: 'Document',
    pluralLabel: 'Documents',
    icon: 'pi-file',
    color: '#7c3aed',
    bg: '#f3e8ff',
    nav: false,
  },
  files: {
    key: 'files',
    label: 'File',
    pluralLabel: 'Files',
    icon: 'pi-folder',
    color: '#475569',
    bg: '#f1f5f9',
    nav: true,
    navOrder: 8,
    routable: false,
  },
  invoices: {
    key: 'invoices',
    label: 'Invoice',
    pluralLabel: 'Invoices',
    icon: 'pi-credit-card',
    color: '#4f46e5',
    bg: '#eef2ff',
    nav: false,
  },
  quotes: {
    key: 'quotes',
    label: 'Quote',
    pluralLabel: 'Quotes',
    icon: 'pi-receipt',
    color: '#a16207',
    bg: '#fef9c3',
    nav: false,
  },
  attachments: {
    key: 'attachments',
    label: 'Attachment',
    pluralLabel: 'Attachments',
    icon: 'pi-paperclip',
    color: '#475569',
    bg: '#f1f5f9',
    nav: false,
  },
  eventMembers: {
    key: 'eventMembers',
    label: 'Event Member',
    pluralLabel: 'Event Members',
    icon: 'pi-users',
    color: '#7c3aed',
    bg: '#f3e8ff',
    nav: false,
  },
  childTickets: {
    key: 'childTickets',
    label: 'Child Ticket',
    pluralLabel: 'Child Tickets',
    icon: 'pi-ticket',
    color: '#c2410c',
    bg: '#ffedd5',
    nav: false,
  },
  freeCrm: {
    key: 'freeCrm',
    label: 'Free CRM',
    pluralLabel: 'Free CRM',
    icon: 'pi-share-alt',
    color: '#0891b2',
    bg: '#cffafe',
    nav: false,
  },
  quotations: {
    key: 'quotations',
    label: 'Quotation',
    pluralLabel: 'Quotations',
    icon: 'pi-file-edit',
    color: '#a16207',
    bg: '#fef9c3',
    nav: false,
  },
})

/**
 * Replace the catalog (used by the boot adapter at app startup).
 * @param {Record<string, AppModule>} next
 */
export function setAppModules(next) {
  for (const key of Object.keys(appModules)) delete appModules[key]
  Object.assign(appModules, next)
}

/**
 * Modules to render in the sidebar, sorted by `navOrder`.
 * @returns {AppModule[]}
 */
export function navModules() {
  return Object.values(appModules)
    .filter((m) => m.nav)
    .sort((a, b) => (a.navOrder ?? 99) - (b.navOrder ?? 99))
}
