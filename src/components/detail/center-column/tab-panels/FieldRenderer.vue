<script>
// Module-level (shared across all FieldRenderer instances): the single contacts
// popover that is currently open, so opening one closes any other.
let openPopover = null

// Close whichever contacts popover is currently open, regardless of which field
// instance owns it. Used so a quick action on one field dismisses another
// field's open popover (e.g. firing a phone action while the email "+N" is open).
function closeOpenPopover() {
  if (openPopover) {
    openPopover.hide()
    openPopover = null
  }
}
</script>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Textarea from 'primevue/textarea'
import InputNumber from 'primevue/inputnumber'
import DatePicker from 'primevue/datepicker'
import AutoComplete from 'primevue/autocomplete'
import Button from 'primevue/button'
import Popover from 'primevue/popover'
import Badge from 'primevue/badge'
import {
  formatDateOnly,
  isValidDate,
  parseDateOnly,
  parseDateTime,
} from '../../../../utils/date.js'
import { appConfig } from '../../../../config/appConfig.js'
import { fetchFilteredRecords, fetchRecord } from '../../../../services/recordService.js'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps({
  fieldKey: { type: String, required: true },
  fieldDef: { type: Object, required: true },
  value: { type: [String, Number, Boolean, Array, Object], default: null },
  editable: { type: Boolean, default: false },
  size: { type: String, default: 'md' }, // 'sm' | 'md'
  verifiedAt: { type: [String, Number], default: null }, // ISO timestamp the email was verified, if any
  // Quick-action icons rendered inline next to phone/email values (and inside
  // the "+N more" popup). The array is the set of allowed action keys for this
  // module (e.g. ['whatsapp','email','call','sms']); empty = no icons shown.
  actions: { type: Array, default: () => [] },
  // Config-driven inline lock (formula fields and their inputs). When true the
  // field cannot be inline-edited; a lock icon + tooltip points to the Edit Page.
  locked: { type: Boolean, default: false },
  lockedReason: { type: String, default: 'Calculated field — not editable here' },
})

const showEditor = computed(() => editing.value)

const emit = defineEmits(['update', 'action'])

// ── Quick actions (call / sms / whatsapp / email) ───────────────────────────
// Icon + styling for each action key, shown inline beside phone/email values.
const ACTION_META = {
  call: { icon: 'pi pi-phone', label: 'Call', mod: 'call' },
  sms: { icon: 'pi pi-comment', label: 'Message', mod: 'sms' },
  whatsapp: { icon: 'pi pi-whatsapp', label: 'WhatsApp', mod: 'wa' },
  email: { icon: 'pi pi-envelope', label: 'Email', mod: 'email' },
}

// Which actions apply to this field's type, intersected with the module's
// allowed `actions` set (preserving the natural call → sms → whatsapp order).
const fieldActions = computed(() => {
  if (!props.actions?.length) return []
  const base =
    props.fieldDef?.type === 'phone'
      ? ['call', 'sms', 'whatsapp']
      : props.fieldDef?.type === 'email'
        ? ['email']
        : []
  return base.filter((a) => props.actions.includes(a))
})

// Emit the chosen action together with the specific value it was fired on, so a
// parent can target a particular phone/email (primary or one from the popup).
function triggerAction(type, value) {
  const v = value ?? (Array.isArray(props.value) ? props.value[0] : props.value)
  emit('action', { type, value: v })
  // Dismiss any open "+N more" popover whenever a quick action fires — including
  // one owned by a *different* field (e.g. clicking a phone action while the
  // email popover is open).
  closeOpenPopover()
}

const editing = ref(false)
const draft = ref(null)
const draftList = ref([]) // working copy for multi-value (email/phone) repeater
const saved = ref(false) // brief post-commit confirmation flash

// Email and phone are multi-value: they edit through a repeater (one row per
// value, with add / remove / make-primary) rather than a single input.
const isMultiField = computed(
  () => props.fieldDef?.type === 'email' || props.fieldDef?.type === 'phone'
)

// ── Relate state ───────────────────────────────────────────────────────────
const relateLabel = ref(null)
const relateSuggestions = ref([])

async function resolveRelateLabel() {
  const id = Array.isArray(props.value) ? props.value[0] : props.value
  const def = props.fieldDef
  if (def?.type !== 'relate' || !def.relateModule || !def.relateLabelField || !id) {
    relateLabel.value = null
    return
  }
  try {
    const rec = await fetchRecord(def.relateModule, id)
    relateLabel.value = rec?.[def.relateLabelField] ?? id
  } catch {
    relateLabel.value = id
  }
}

watch(
  () => [props.fieldDef?.type, props.fieldDef?.relateModule, props.value],
  () => {
    resolveRelateLabel()
  },
  { immediate: true }
)

async function searchRelate(event) {
  const def = props.fieldDef
  if (!def?.relateModule || !def.relateLabelField) {
    relateSuggestions.value = []
    return
  }
  const q = (event?.query ?? '').toLowerCase()
  const { rows } = await fetchFilteredRecords(def.relateModule, { page: 1, pageSize: 25 })
  relateSuggestions.value = rows
    .filter(
      (r) =>
        !q ||
        String(r[def.relateLabelField] ?? '')
          .toLowerCase()
          .includes(q)
    )
    .map((r) => ({ id: r.id, label: r[def.relateLabelField] ?? r.id }))
}

// Seed the editable `draft` from the current value, per field type.
function seedDraft() {
  if (isMultiField.value) {
    const arr = Array.isArray(props.value)
      ? props.value
      : props.value !== null && props.value !== undefined && props.value !== ''
        ? [props.value]
        : []
    // Always keep at least one (empty) row so there's something to type into.
    draftList.value = arr.length ? arr.map((v) => String(v)) : ['']
    return
  }
  if (props.fieldDef?.type === 'date') {
    draft.value = parseDateOnly(props.value)
  } else if (props.fieldDef?.type === 'datetime') {
    draft.value = parseDateTime(props.value)
  } else if (props.fieldDef?.type === 'relate') {
    const id = Array.isArray(props.value) ? props.value[0] : props.value
    draft.value = id ? { id, label: relateLabel.value ?? id } : null
  } else {
    draft.value = Array.isArray(props.value) ? (props.value[0] ?? '') : props.value
  }
}

// Pure transform: draft → the value to persist (date→ISO, currency, relate→id,
// and array first-value merge).
function computeNextValue(draftVal) {
  let nextValue = draftVal

  if (props.fieldDef?.type === 'date' && isValidDate(draftVal)) {
    nextValue = formatDateOnly(draftVal)
  } else if (props.fieldDef?.type === 'datetime' && isValidDate(draftVal)) {
    nextValue = draftVal.toISOString()
  } else if (props.fieldDef?.type === 'relate') {
    // Store the related record's id; label resolved on read.
    nextValue = draftVal && typeof draftVal === 'object' ? draftVal.id : draftVal
  }

  if (Array.isArray(props.value)) {
    const remainingValues = props.value.slice(1)
    nextValue =
      nextValue === null || nextValue === undefined || nextValue === ''
        ? remainingValues
        : [nextValue, ...remainingValues]
  }
  return nextValue
}

// ── Multi-value (email/phone) repeater helpers ───────────────────────────────
// Trimmed, non-empty values in their current order — the array we persist.
function cleanedList() {
  return draftList.value.map((s) => String(s ?? '').trim()).filter((s) => s !== '')
}
function addEntry() {
  draftList.value.push('')
}
function removeEntry(index) {
  draftList.value.splice(index, 1)
  if (draftList.value.length === 0) draftList.value.push('')
}
function makePrimary(index) {
  if (index <= 0) return
  const [moved] = draftList.value.splice(index, 1)
  draftList.value.unshift(moved)
}

function startEdit() {
  // Locked (formula) fields are not inline-editable. The lock icon is a
  // non-interactive affordance shown on hover — clicking it does nothing.
  if (props.locked) return
  if (!props.editable) return
  seedDraft()
  editing.value = true
}

// Brief post-commit confirmation flash at the point of edit. Restart-safe
// (toggles false→true per commit) and honoured alongside the corner toast.
function flashSaved() {
  saved.value = false
  requestAnimationFrame(() => {
    saved.value = true
    setTimeout(() => {
      saved.value = false
    }, 900)
  })
}

function isDirty(nextValue) {
  const current = Array.isArray(props.value) ? props.value : props.value
  if (Array.isArray(nextValue) && Array.isArray(current)) {
    return (
      nextValue.length !== current.length || nextValue.some((v, i) => String(v) !== String(current[i]))
    )
  }
  const norm = (v) => (v === null || v === undefined ? '' : v)
  return norm(nextValue) !== norm(current)
}

function commit() {
  const nextValue = isMultiField.value ? cleanedList() : computeNextValue(draft.value)
  editing.value = false
  if (!isDirty(nextValue)) {
    draft.value = null
    draftList.value = []
    return
  }
  emit('update', nextValue)
  flashSaved()
}

function onInputCommit() {
  commit()
}
function onInputCancel() {
  cancel()
}

function cancel() {
  editing.value = false
  draft.value = null
  draftList.value = []
}

// ── Display formatting ─────────────────────────────────────────────────────
const displayValue = computed(() => {
  const rawV = props.value
  if (
    rawV === null ||
    rawV === undefined ||
    rawV === '' ||
    (Array.isArray(rawV) && rawV.length === 0)
  )
    return t('common.notSet')

  const v = Array.isArray(rawV) ? rawV[0] : rawV

  switch (props.fieldDef?.type) {
    case 'currency':
      return new Intl.NumberFormat(appConfig.locale, {
        style: 'currency',
        currency: props.fieldDef.currency ?? appConfig.currency,
        maximumFractionDigits: 0,
      }).format(v)
    case 'date': {
      const d = parseDateOnly(v)
      if (!d) return String(v)
      return d.toLocaleDateString(appConfig.locale, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    }
    case 'datetime': {
      const d = parseDateTime(v)
      if (!d) return String(v)
      const datePart = d.toLocaleDateString(appConfig.locale, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
      const timePart = d.toLocaleTimeString(appConfig.locale, {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })
      return `${datePart} · ${timePart}`
    }
    case 'url':
      return v
    case 'relate':
      return relateLabel.value ?? String(v)
    default:
      return String(v)
  }
})

// Dial-code → flag emoji. Keys sorted longest-first so the lookup loop
// matches the most-specific code (e.g. +1242 before +1).
const DIAL_FLAGS = {
  // +1 NANP 4-digit area codes (Caribbean / Pacific territories)
  '+1242':'🇧🇸','+1246':'🇧🇧','+1264':'🇦🇮','+1268':'🇦🇬','+1284':'🇻🇬',
  '+1340':'🇻🇮','+1345':'🇰🇾','+1441':'🇧🇲','+1473':'🇬🇩','+1649':'🇹🇨',
  '+1664':'🇲🇸','+1670':'🇲🇵','+1671':'🇬🇺','+1684':'🇦🇸','+1721':'🇸🇽',
  '+1758':'🇱🇨','+1767':'🇩🇲','+1784':'🇻🇨','+1787':'🇵🇷','+1809':'🇩🇴',
  '+1829':'🇩🇴','+1849':'🇩🇴','+1868':'🇹🇹','+1869':'🇰🇳','+1876':'🇯🇲',
  '+1939':'🇵🇷',
  // Africa 3-digit
  '+212':'🇲🇦','+213':'🇩🇿','+216':'🇹🇳','+218':'🇱🇾','+220':'🇬🇲',
  '+221':'🇸🇳','+222':'🇲🇷','+223':'🇲🇱','+224':'🇬🇳','+225':'🇨🇮',
  '+226':'🇧🇫','+227':'🇳🇪','+228':'🇹🇬','+229':'🇧🇯','+230':'🇲🇺',
  '+231':'🇱🇷','+232':'🇸🇱','+233':'🇬🇭','+234':'🇳🇬','+235':'🇹🇩',
  '+236':'🇨🇫','+237':'🇨🇲','+238':'🇨🇻','+239':'🇸🇹','+240':'🇬🇶',
  '+241':'🇬🇦','+242':'🇨🇬','+243':'🇨🇩','+244':'🇦🇴','+245':'🇬🇼',
  '+248':'🇸🇨','+249':'🇸🇩','+250':'🇷🇼','+251':'🇪🇹','+252':'🇸🇴',
  '+253':'🇩🇯','+254':'🇰🇪','+255':'🇹🇿','+256':'🇺🇬','+257':'🇧🇮',
  '+258':'🇲🇿','+260':'🇿🇲','+261':'🇲🇬','+262':'🇷🇪','+263':'🇿🇼',
  '+264':'🇳🇦','+265':'🇲🇼','+266':'🇱🇸','+267':'🇧🇼','+268':'🇸🇿',
  '+269':'🇰🇲','+290':'🇸🇭','+291':'🇪🇷','+297':'🇦🇼','+298':'🇫🇴',
  '+299':'🇬🇱',
  // Europe 3-digit
  '+350':'🇬🇮','+351':'🇵🇹','+352':'🇱🇺','+353':'🇮🇪','+354':'🇮🇸',
  '+355':'🇦🇱','+356':'🇲🇹','+357':'🇨🇾','+358':'🇫🇮','+359':'🇧🇬',
  '+370':'🇱🇹','+371':'🇱🇻','+372':'🇪🇪','+373':'🇲🇩','+374':'🇦🇲',
  '+375':'🇧🇾','+376':'🇦🇩','+377':'🇲🇨','+378':'🇸🇲','+380':'🇺🇦',
  '+381':'🇷🇸','+382':'🇲🇪','+385':'🇭🇷','+386':'🇸🇮','+387':'🇧🇦',
  '+389':'🇲🇰','+420':'🇨🇿','+421':'🇸🇰','+423':'🇱🇮',
  // Americas 3-digit
  '+501':'🇧🇿','+502':'🇬🇹','+503':'🇸🇻','+504':'🇭🇳','+505':'🇳🇮',
  '+506':'🇨🇷','+507':'🇵🇦','+509':'🇭🇹','+590':'🇬🇵','+591':'🇧🇴',
  '+592':'🇬🇾','+593':'🇪🇨','+595':'🇵🇾','+597':'🇸🇷','+598':'🇺🇾',
  '+599':'🇨🇼',
  // Oceania 3-digit
  '+670':'🇹🇱','+673':'🇧🇳','+674':'🇳🇷','+675':'🇵🇬','+676':'🇹🇴',
  '+677':'🇸🇧','+678':'🇻🇺','+679':'🇫🇯','+680':'🇵🇼','+682':'🇨🇰',
  '+685':'🇼🇸','+686':'🇰🇮','+687':'🇳🇨','+688':'🇹🇻','+689':'🇵🇫',
  '+691':'🇫🇲','+692':'🇲🇭',
  // Asia 3-digit
  '+850':'🇰🇵','+852':'🇭🇰','+853':'🇲🇴','+855':'🇰🇭','+856':'🇱🇦',
  '+880':'🇧🇩','+886':'🇹🇼',
  // Middle East 3-digit
  '+960':'🇲🇻','+961':'🇱🇧','+962':'🇯🇴','+963':'🇸🇾','+964':'🇮🇶',
  '+965':'🇰🇼','+966':'🇸🇦','+967':'🇾🇪','+968':'🇴🇲','+970':'🇵🇸',
  '+971':'🇦🇪','+972':'🇮🇱','+973':'🇧🇭','+974':'🇶🇦','+975':'🇧🇹',
  '+976':'🇲🇳','+977':'🇳🇵','+992':'🇹🇯','+993':'🇹🇲','+994':'🇦🇿',
  '+995':'🇬🇪','+996':'🇰🇬','+998':'🇺🇿',
  // 2-digit codes
  '+20':'🇪🇬','+27':'🇿🇦','+30':'🇬🇷','+31':'🇳🇱','+32':'🇧🇪',
  '+33':'🇫🇷','+34':'🇪🇸','+36':'🇭🇺','+39':'🇮🇹','+40':'🇷🇴',
  '+41':'🇨🇭','+43':'🇦🇹','+44':'🇬🇧','+45':'🇩🇰','+46':'🇸🇪',
  '+47':'🇳🇴','+48':'🇵🇱','+49':'🇩🇪','+51':'🇵🇪','+52':'🇲🇽',
  '+53':'🇨🇺','+54':'🇦🇷','+55':'🇧🇷','+56':'🇨🇱','+57':'🇨🇴',
  '+58':'🇻🇪','+60':'🇲🇾','+61':'🇦🇺','+62':'🇮🇩','+63':'🇵🇭',
  '+64':'🇳🇿','+65':'🇸🇬','+66':'🇹🇭','+81':'🇯🇵','+82':'🇰🇷',
  '+84':'🇻🇳','+86':'🇨🇳','+90':'🇹🇷','+91':'🇮🇳','+92':'🇵🇰',
  '+93':'🇦🇫','+94':'🇱🇰','+95':'🇲🇲','+98':'🇮🇷',
  // 1-digit codes (matched last)
  '+7':'🇷🇺','+1':'🇺🇸',
}

const getPhoneFlag = (val) => {
  if (!val) return null
  const v = String(val)
  if (!v.startsWith('+')) return null
  for (const len of [5, 4, 3, 2]) {
    const flag = DIAL_FLAGS[v.slice(0, len)]
    if (flag) return flag
  }
  return null
}

const isEmpty = computed(() => {
  const v = props.value
  return v === null || v === undefined || v === '' || (Array.isArray(v) && v.length === 0)
})

const verifiedAtLabel = computed(() => {
  const type = props.fieldDef?.type
  if ((type !== 'email' && type !== 'phone') || isEmpty.value || !props.verifiedAt) return null
  const d = parseDateTime(props.verifiedAt)
  if (!d) return null
  const datePart = d.toLocaleDateString(appConfig.locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  const timePart = d.toLocaleTimeString(appConfig.locale, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
  return `${datePart} · ${timePart}`
})

const phoneFlag = computed(() => {
  if (props.fieldDef?.type !== 'phone') return null
  const v = Array.isArray(props.value) ? props.value[0] : props.value
  return getPhoneFlag(v)
})

const op = ref()
const toggle = (event) => {
  // Only one contacts popover may be open at a time across all fields, so close
  // any other field's open popover before toggling this one (e.g. clicking the
  // phone "+N more" while the email popover is open dismisses the email one).
  if (openPopover && openPopover !== op.value) {
    const other = openPopover
    openPopover = null
    other.hide()
    // The other popover's outside-click listener will swallow this same click,
    // so open ours on the next tick once that teardown has finished.
    const target = event.currentTarget
    nextTick(() => {
      op.value.show({ currentTarget: target }, target)
      openPopover = op.value
    })
    return
  }
  op.value.toggle(event)
  openPopover = openPopover === op.value ? null : op.value
}
const closePopover = () => {
  if (openPopover === op.value) openPopover = null
  op.value?.hide()
}

const hoveredContactIdx = ref(null)
const copiedContactIdx = ref(null)

function copyContact(val, idx) {
  navigator.clipboard.writeText(val).catch(() => {})
  copiedContactIdx.value = idx
  setTimeout(() => {
    copiedContactIdx.value = null
  }, 1500)
}

const valueCopied = ref(false)

function copyValue() {
  const val = Array.isArray(props.value) ? props.value[0] : props.value
  navigator.clipboard.writeText(String(val ?? '')).catch(() => {})
  valueCopied.value = true
  setTimeout(() => {
    valueCopied.value = false
  }, 1500)
}
</script>

<template>
  <div
    class="field-renderer"
    :class="[`size-${size}`, { editable, editing, 'just-saved': saved }]"
  >
    <!-- Editing state -->
    <template v-if="showEditor">
      <!-- Multi-value repeater (email / phone): one row per value, with
           make-primary / remove, plus an add button. -->
      <div v-if="isMultiField" class="field-repeater">
        <div
          v-for="(_, i) in draftList"
          :key="i"
          class="fr-row"
          :class="{ 'fr-row--primary': i === 0 }"
        >
          <i
            :class="fieldDef.type === 'email' ? 'pi pi-envelope' : 'pi pi-phone'"
            class="fr-type-icon"
          />
          <InputText
            v-model="draftList[i]"
            :type="fieldDef.type === 'email' ? 'email' : 'tel'"
            :placeholder="fieldDef.type === 'email' ? 'name@example.com' : '+1 555 0100'"
            size="small"
            class="fr-input"
          />
          <div class="fr-row-actions">
            <span v-if="i === 0" class="fr-badge-primary">Primary</span>
            <button
              v-else
              type="button"
              class="fr-icon-btn"
              title="Set as primary"
              @click="makePrimary(i)"
            >
              <i class="pi pi-star" />
            </button>
            <button
              type="button"
              class="fr-icon-btn fr-icon-btn--danger"
              title="Remove"
              @click="removeEntry(i)"
            >
              <i class="pi pi-times" />
            </button>
          </div>
        </div>
        <button type="button" class="fr-add" @click="addEntry">
          <i class="pi pi-plus" />
          Add {{ fieldDef.type === 'phone' ? 'phone' : 'email' }}
        </button>
      </div>

      <!-- Select -->
      <Select
        v-else-if="fieldDef.type === 'select'"
        v-model="draft"
        :options="fieldDef.options"
        filter
        filter-placeholder="Search…"
        size="small"
        class="field-select"
        @blur="onInputCommit"
        @change="onInputCommit"
      />

      <!-- Textarea -->
      <Textarea
        v-else-if="fieldDef.type === 'textarea'"
        v-model="draft"
        rows="5"
        class="field-textarea"
        @blur="onInputCommit"
        @keydown.escape="onInputCancel"
      />

      <!-- Currency -->
      <InputNumber
        v-else-if="fieldDef.type === 'currency'"
        v-model="draft"
        mode="currency"
        :currency="fieldDef.currency ?? 'USD'"
        :max-fraction-digits="0"
        @blur="onInputCommit"
      />

      <!-- Number -->
      <InputNumber
        v-else-if="fieldDef.type === 'number'"
        v-model="draft"
        @blur="onInputCommit"
        @keydown.escape="onInputCancel"
      />

      <!-- Date -->
      <DatePicker
        v-else-if="fieldDef.type === 'date'"
        v-model="draft"
        date-format="M d, yy"
        show-icon
        show-button-bar
        panel-class="crm-cal-panel"
        size="small"
        @blur="onInputCommit"
        @keydown.escape="onInputCancel"
      />

      <!-- DateTime -->
      <DatePicker
        v-else-if="fieldDef.type === 'datetime'"
        v-model="draft"
        show-time
        date-format="M d, yy"
        show-icon
        show-button-bar
        panel-class="crm-cal-panel"
        size="small"
        @blur="onInputCommit"
        @keydown.escape="onInputCancel"
      />

      <!-- Relate (autocomplete against target module) -->
      <AutoComplete
        v-else-if="fieldDef.type === 'relate'"
        v-model="draft"
        :suggestions="relateSuggestions"
        option-label="label"
        :complete-on-focus="true"
        size="small"
        @complete="searchRelate"
        @item-select="onInputCommit"
        @keydown.escape="onInputCancel"
      />

      <!-- Text/Email/Phone/URL -->
      <InputText
        v-else
        v-model="draft"
        :type="fieldDef.type === 'email' ? 'email' : fieldDef.type === 'phone' ? 'tel' : 'text'"
        size="small"
        @blur="onInputCommit"
        @keydown.enter="onInputCommit"
        @keydown.escape="onInputCancel"
      />

      <div class="edit-actions">
        <Button
          icon="pi pi-check"
          text
          rounded
          severity="success"
          size="small"
          title="Save"
          @click="commit"
        />
      </div>
    </template>

    <!-- Display state -->
    <template v-else>
      <div style="display: flex; flex-direction: column; width: 100%; min-width: 0">
        <div class="fr-display-row">
          <div class="fr-primary" :class="{ 'fr-primary--phone': fieldDef.type === 'phone' }">
            <a
              v-if="fieldDef.type === 'url' && !isEmpty"
              :href="Array.isArray(value) ? value[0] : value"
              target="_blank"
              rel="noopener"
              class="field-link"
              @click.stop
              >{{ displayValue }}</a
            >

            <a
              v-else-if="fieldDef.type === 'email' && !isEmpty"
              :href="`mailto:${Array.isArray(value) ? value[0] : value}`"
              class="field-link field-email"
              :title="displayValue"
              @click.stop
              >{{ displayValue }}</a
            >

            <a
              v-else-if="fieldDef.type === 'phone' && !isEmpty"
              :href="`tel:${Array.isArray(value) ? value[0] : value}`"
              class="field-link field-phone"
              @click.stop
            >
              <span v-if="phoneFlag" class="phone-flag">{{ phoneFlag }}</span>
              <span class="phone-num">{{ displayValue }}</span>
            </a>

            <span v-else class="field-value" :class="{ empty: isEmpty }" @click="startEdit">{{
              displayValue
            }}</span>

            <div
              v-if="!isEmpty && (fieldDef.type === 'email' || fieldDef.type === 'phone')"
              class="field-actions"
            >
              <!-- Copy / edit live in a drawer that stays collapsed (zero width)
                   until the field is hovered, then slides open before the
                   always-visible quick-action icons. -->
              <div class="fr-contact-drawer">
                <div class="fr-contact-drawer-inner">
                  <button
                    class="field-action-btn"
                    :class="{ 'field-action-btn--copied': valueCopied }"
                    :title="valueCopied ? 'Copied!' : 'Copy'"
                    :aria-label="valueCopied ? 'Copied!' : 'Copy'"
                    @click.stop="copyValue"
                  >
                    <i :class="valueCopied ? 'pi pi-check' : 'pi pi-copy'" />
                  </button>
                  <button
                    v-if="editable"
                    class="field-action-btn"
                    title="Edit"
                    aria-label="Edit"
                    @click.stop="startEdit"
                  >
                    <i class="pi pi-pencil" />
                  </button>
                </div>
              </div>
              <button
                v-for="act in fieldActions"
                :key="act"
                class="field-action-btn"
                :class="`field-action-btn--${ACTION_META[act].mod}`"
                :title="ACTION_META[act].label"
                :aria-label="ACTION_META[act].label"
                @click.stop="triggerAction(act)"
              >
                <i :class="ACTION_META[act].icon" />
              </button>
            </div>
            <span
              v-if="locked"
              class="field-edit-btn field-lock-btn"
              :title="lockedReason"
              aria-hidden="true"
            >
              <i class="pi pi-lock" />
            </span>
            <button
              v-else-if="editable && (isEmpty || (fieldDef.type !== 'email' && fieldDef.type !== 'phone'))"
              class="field-edit-btn"
              title="Edit"
              @click="startEdit"
            >
              <i class="pi pi-pencil" />
            </button>
          </div>

          <div v-if="Array.isArray(value) && value.length > 1" class="fr-more">
            <Badge :value="`+${value.length - 1}`" class="more-badge" @click.stop="toggle" />
            <Popover ref="op" class="contacts-popover">
              <div class="cp-inner" @mousedown.stop @click.stop>
                <div class="cp-header">
                  <span class="cp-header-title">{{
                    fieldDef.type === 'phone' ? 'All Phones' : 'All Emails'
                  }}</span>
                  <button
                    type="button"
                    class="cp-close-btn"
                    title="Close"
                    aria-label="Close"
                    @click.stop="closePopover"
                  >
                    <i class="pi pi-times" />
                  </button>
                </div>
                <div class="cp-list">
                  <div
                    v-for="(extra, idx) in value.slice(1)"
                    :key="idx"
                    class="cp-item"
                    @mouseenter="hoveredContactIdx = idx"
                    @mouseleave="hoveredContactIdx = null"
                  >
                    <div class="cp-item-left">
                      <span v-if="fieldDef.type === 'phone' && getPhoneFlag(extra)" class="cp-phone-flag">{{ getPhoneFlag(extra) }}</span>
                      <div class="cp-item-info">
                        <span class="cp-item-value">{{ extra }}</span>
                      </div>
                    </div>
                    <div class="cp-actions">
                      <button
                        class="cp-action-btn"
                        :class="{ 'cp-action-btn--copied': copiedContactIdx === idx }"
                        :title="copiedContactIdx === idx ? 'Copied!' : 'Copy'"
                        :aria-label="copiedContactIdx === idx ? 'Copied!' : 'Copy'"
                        @click.stop="copyContact(extra, idx)"
                      >
                        <i :class="copiedContactIdx === idx ? 'pi pi-check' : 'pi pi-copy'" />
                      </button>
                      <button
                        v-for="act in fieldActions"
                        :key="act"
                        class="cp-action-btn"
                        :class="`cp-action-btn--${ACTION_META[act].mod}`"
                        :title="ACTION_META[act].label"
                        :aria-label="ACTION_META[act].label"
                        @click.stop="triggerAction(act, extra)"
                      >
                        <i :class="ACTION_META[act].icon" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </Popover>
          </div>

        </div>

        <!-- Verification status for email / phone -->
        <div
          v-if="(fieldDef.type === 'email' || fieldDef.type === 'phone') && !isEmpty && verifiedAt"
          class="field-verified"
        >
          <i class="pi pi-check-circle" />
          <span>Verified</span>
          <span v-if="verifiedAtLabel" class="field-verified-ts">· {{ verifiedAtLabel }}</span>
        </div>

      </div>
    </template>
  </div>
</template>

<style scoped>
.field-renderer {
  display: flex;
  align-items: center;
  gap: 4px;
  min-height: 20px;
  position: relative;
}

/* Brief "just saved" confirmation flash at the point of edit. box-shadow halo
   doesn't affect layout; honours reduced-motion. */
.field-renderer.just-saved {
  border-radius: 6px;
  animation: fieldSavedFlash 0.9s ease-out;
}

@keyframes fieldSavedFlash {
  0%,
  55% {
    background: var(--crm-success-light);
    box-shadow: 0 0 0 4px var(--crm-success-light);
  }
  100% {
    background: transparent;
    box-shadow: 0 0 0 4px transparent;
  }
}

@media (prefers-reduced-motion: reduce) {
  .field-renderer.just-saved {
    animation: none;
  }
}

.field-renderer.editable:hover .field-edit-btn {
  opacity: 1;
}

.field-value {
  font-size: 14px;
  font-weight: 500;
  color: #0f172a;
  line-height: 1.5;
  word-break: break-word;
  max-height: 72px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
}

.field-value::-webkit-scrollbar {
  width: 4px;
}

.field-value::-webkit-scrollbar-track {
  background: transparent;
}

.field-value::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

.field-renderer.editable .field-value:not(.empty) {
  cursor: pointer;
  border-bottom: 1px dotted #cbd5e1;
  transition:
    border-color 0.15s,
    color 0.15s;
}

.field-renderer.editable .field-value:not(.empty):hover {
  border-bottom-color: var(--crm-accent);
  color: var(--crm-accent);
}

.field-value.empty {
  color: #94a3b8;
  font-style: italic;
  font-weight: 400;
}

.field-renderer.size-sm .field-value {
  font-size: 14px;
}

.field-link {
  font-size: 14px;
  font-weight: 400;
  color: var(--crm-accent-hover);
  word-break: break-all;
  text-decoration: none;
  transition: color 0.15s;
}

.field-link:hover {
  color: var(--crm-accent);
  text-decoration: underline;
}

/* Phone: underline only the number text (not the flag emoji) and tint on hover */
.field-phone:hover {
  text-decoration: none;
}

.field-phone:hover .phone-num {
  text-decoration: underline;
}

.phone-flag {
  font-size: 14px;
  line-height: 1;
  flex-shrink: 0;
}

.cp-phone-flag {
  font-size: 15px;
  line-height: 1;
  flex-shrink: 0;
}

.field-verified {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 3px;
  font-size: 11px;
  font-weight: 500;
  color: #15803d;
  line-height: 1.3;
}

.field-verified .pi {
  font-size: 11px;
}

.field-verified-ts {
  color: #94a3b8;
  font-weight: 400;
}

.field-email {
  flex: 1 1 0;
  min-width: 0;
  word-break: break-all;
  white-space: normal;
}

.field-phone {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: 1 1 0;
  min-width: 0;
  word-break: break-all;
  white-space: normal;
}


.field-renderer.size-sm .field-link {
  font-size: 14px;
}

.field-edit-btn {
  background: none;
  border: none;
  padding: 2px 4px;
  color: var(--crm-text-muted);
  font-size: 11px;
  opacity: 0;
  transition: opacity 0.15s;
  flex-shrink: 0;
}

.field-edit-btn:hover {
  color: var(--crm-accent);
}

.field-edit-btn--copied {
  opacity: 1;
  color: #16a34a;
}

.field-edit-btn--in-drawer {
  opacity: 1;
}

/* Lock affordance for formula / formula-input fields — revealed on hover, like
   the edit pencil. Non-interactive: it only signals the field can't be edited
   inline (a tooltip explains why). */
.field-lock-btn {
  cursor: default;
}
.field-renderer:hover .field-lock-btn {
  opacity: 1;
}

/* Copy/edit drawer — collapsed to zero width until the field is hovered, then it
   slides open before the quick-action icons. Uses the grid 0fr→1fr collapse so
   it animates to the EXACT content width (no max-width overshoot that would keep
   nudging the neighbouring icons after they're revealed). The negative margin
   cancels the parent's 4px gap so the drawer reserves no space when collapsed. */
.fr-contact-drawer {
  display: grid;
  grid-template-columns: 0fr;
  margin-right: -4px;
  opacity: 0;
  pointer-events: none;
  transition:
    grid-template-columns 0.2s ease,
    margin-right 0.2s ease,
    opacity 0.15s ease;
}

.fr-contact-drawer-inner {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  overflow: hidden;
}

.field-renderer:hover .fr-contact-drawer {
  grid-template-columns: 1fr;
  margin-right: 0;
  opacity: 1;
  pointer-events: auto;
}

.field-action-btn--copied {
  background: #ecfdf5 !important;
  color: #16a34a !important;
}

/* Value + quick-action icons + "more" badge share one wrapping row, so when
   space runs out (e.g. edit/copy appear on hover) the badge drops to the next
   line instead of overlapping the icons. */
.fr-display-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 2px 6px;
  width: 100%;
  min-width: 0;
}

/* Value + its inline action icons + the "+N more" badge stay together as one
   unit so the icons and badge are always beside the value, never on their own
   line. The secondary edit/copy group is what wraps below when space is tight. */
.fr-primary {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  flex: 1 1 auto;
}

/* Phone: stretch to fill available width like other field types. */
.fr-primary--phone {
  flex: 1 1 0;
  min-width: 0;
}

.fr-more {
  flex-shrink: 0;
}

/* Hover-only edit/copy — lowest priority; pushed right and allowed to wrap. */
.field-edit-group {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
  margin-left: auto;
}

.field-actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

/* Inline quick-action icons (call / sms / whatsapp / email) — always visible,
   sitting right after the phone/email value like in the reference design. */
.field-action-btn {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: #516f90;
  font-size: 12px;
  cursor: pointer;
  transition:
    background 0.15s,
    color 0.15s;
}

.field-action-btn:hover {
  color: #374a63;
}

.field-action-btn--wa,
.field-action-btn--email,
.field-action-btn--sms,
.field-action-btn--call {
  background: transparent;
  color: #516f90;
}

.field-action-btn--wa:hover {
  color: #16a34a;
}

.field-action-btn--email:hover {
  color: var(--crm-accent);
}

.field-action-btn--sms:hover {
  color: #0891b2;
}

.field-action-btn--call:hover {
  color: #d97706;
}

@media (hover: none) {
  .field-edit-btn {
    opacity: 1;
  }
}

.field-select,
.field-input {
  flex: 1;
}

.field-textarea {
  flex: 1;
  width: 100%;
  min-height: 120px;
  resize: vertical;
}

:deep(.field-textarea.p-textarea) {
  width: 100% !important;
  min-height: 120px !important;
  border: 1.5px solid #c7d2fe !important;
  border-radius: 8px !important;
  background: #ffffff !important;
  font-size: 13px !important;
  color: #0f172a !important;
  padding: 10px 12px !important;
  resize: vertical !important;
  box-shadow: none !important;
  transition: border-color 0.15s !important;
}

:deep(.field-textarea.p-textarea:focus) {
  border-color: #818cf8 !important;
  box-shadow: 0 0 0 3px rgba(129, 140, 248, 0.15) !important;
  outline: none !important;
}

:deep(.p-inputtext),
:deep(.p-inputnumber),
:deep(.p-select),
:deep(.p-textarea) {
  font-size: 13px !important;
  border-radius: var(--crm-radius-sm) !important;
}

:deep(.p-datepicker .p-datepicker-trigger) {
  font-size: 12px !important;
}

/* ── Multi-value repeater (email / phone) ─────────────────────────────────── */
.field-repeater {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  flex: 1;
  min-width: 0;
}

.fr-row {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  padding: var(--sp-2);
  border: 1px solid var(--crm-border-light);
  border-radius: var(--crm-radius);
  background: var(--crm-bg, #f8fafc);
  transition: border-color 0.15s;
}

.fr-row:focus-within {
  border-color: var(--crm-accent);
  background: var(--crm-surface);
}

.fr-row--primary {
  border-color: var(--crm-accent);
  border-left: 3px solid var(--crm-accent);
  background: var(--crm-accent-light);
}

.fr-row--primary:focus-within {
  background: var(--crm-accent-light);
}

.fr-type-icon {
  flex-shrink: 0;
  font-size: var(--crm-text-sm);
  color: var(--crm-text-label);
  opacity: 0.6;
}

.fr-input {
  flex: 1;
  min-width: 0;
}

.fr-row-actions {
  display: flex;
  align-items: center;
  gap: var(--sp-1);
  flex-shrink: 0;
}

.fr-badge-primary {
  font-size: var(--crm-text-xs);
  font-weight: var(--crm-fw-semi);
  color: var(--crm-accent);
  background: var(--crm-accent-light);
  border: 1px solid var(--crm-accent);
  border-radius: 999px;
  padding: 1px var(--sp-2);
  white-space: nowrap;
  opacity: 0.85;
}

.fr-icon-btn {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--crm-border);
  border-radius: var(--crm-radius-sm);
  background: var(--crm-surface);
  color: var(--crm-text-label);
  cursor: pointer;
  font-size: var(--crm-text-xs);
  transition:
    background 0.15s,
    color 0.15s,
    border-color 0.15s;
}

.fr-icon-btn:hover {
  background: var(--crm-border-light);
  color: var(--crm-text-primary);
  border-color: var(--crm-border);
}

.fr-icon-btn--danger:hover {
  background: #fef2f2;
  color: #dc2626;
  border-color: #fecaca;
}

.fr-add {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-1);
  width: 100%;
  padding: var(--sp-2) var(--sp-3);
  border: 1px dashed var(--crm-border);
  border-radius: var(--crm-radius);
  background: transparent;
  color: var(--crm-accent-hover);
  font-size: var(--crm-text-sm);
  font-weight: var(--crm-fw-semi);
  cursor: pointer;
  transition:
    background 0.15s,
    border-color 0.15s;
}

.fr-add:hover {
  background: var(--crm-accent-light);
  border-color: var(--crm-accent);
}

.fr-add .pi {
  font-size: var(--crm-text-xs);
}

.edit-actions {
  display: flex;
  gap: 4px;
  flex-shrink: 0;
}

:deep(.edit-actions .p-button) {
  width: 24px !important;
  height: 24px !important;
}

:deep(.edit-actions .p-button .p-icon) {
  font-size: 11px !important;
}

:deep(.more-badge) {
  background: #eef1f5 !important;
  color: #516f90 !important;
  font-size: 11px !important;
  font-weight: 600 !important;
  cursor: pointer;
  border-radius: 7px !important;
  height: 24px !important;
  line-height: 24px !important;
  min-width: 0 !important;
  padding: 0 8px !important;
  white-space: nowrap !important;
}
:deep(.more-badge:hover) {
  background: #dde4ee !important;
}

.cp-inner {
  min-width: 240px;
  max-width: min(320px, calc(100vw - 24px));
  padding: 12px;
  font-family: var(--crm-font);
}

.cp-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.7px;
  margin-bottom: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f1f5f9;
}

.cp-header-title {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cp-close-btn {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  font-size: 11px;
  transition:
    background 0.15s,
    color 0.15s;
}

.cp-close-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.cp-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.cp-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px;
  background: #f8fafc;
  border-radius: 10px;
  transition: background 0.15s;
  gap: 8px;
}

.cp-item:hover {
  background: #eef1f5;
}

.cp-item-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
}


.cp-item-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.cp-item-value {
  font-size: 13px;
  font-weight: 600;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cp-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  opacity: 1;
  flex-shrink: 0;
}

.cp-action-btn {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #64748b;
  transition:
    background 0.15s,
    color 0.15s,
    border-color 0.15s;
  padding: 0;
  font-size: 11px;
}

.cp-action-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
  border-color: #cbd5e1;
}

.cp-action-btn--copied {
  background: #ecfdf5 !important;
  color: #16a34a !important;
  border-color: #86efac !important;
}

.cp-action-btn--wa:hover {
  background: #dcfce7;
  color: #16a34a;
  border-color: #86efac;
}

.cp-action-btn--email:hover {
  background: #dbeafe;
  color: var(--crm-accent);
  border-color: #93c5fd;
}

.cp-action-btn--sms:hover {
  background: #cffafe;
  color: #0891b2;
  border-color: #67e8f9;
}

.cp-action-btn--call:hover {
  background: #fef3c7;
  color: #d97706;
  border-color: #fcd34d;
}
</style>

<style>
.contacts-popover.p-popover {
  border-radius: 14px !important;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.18) !important;
  border: 1px solid rgba(226, 232, 240, 0.9) !important;
  padding: 0 !important;
  overflow: hidden;
  animation: cpPopIn 0.18s cubic-bezier(0.16, 1, 0.3, 1);
}

.contacts-popover.p-popover .p-popover-content {
  padding: 0 !important;
}

.contacts-popover.p-popover::before,
.contacts-popover.p-popover::after {
  display: none !important;
}

@keyframes cpPopIn {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(-4px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}
</style>
