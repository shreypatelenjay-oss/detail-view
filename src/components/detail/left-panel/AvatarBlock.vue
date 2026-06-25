<script setup>
import { computed, ref, watch } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import TagRow from './TagRow.vue'

const props = defineProps({
  record: { type: Object, required: true },
  avatarField: { type: String, required: true },
  title: { type: String, default: '' },
  // Underlying field keys that make up the title (e.g. ['firstName','lastName']).
  titleFields: { type: Array, default: () => [] },
  // Field definitions, used to label and gate the name editor's inputs.
  fields: { type: Object, default: () => ({}) },
  showTags: { type: Boolean, default: true },
})

// Full display name, falling back to the avatar field for modules that don't
// define `recordTitleFields`.
const displayName = computed(() => props.title || props.record[props.avatarField] || '')

// Truncate the avatar/title display to 90 characters with an ellipsis. The full
// value stays available via the `title` tooltip.
const NAME_MAX_LEN = 90
const truncatedName = computed(() =>
  displayName.value.length > NAME_MAX_LEN
    ? displayName.value.slice(0, NAME_MAX_LEN) + '…'
    : displayName.value
)

const emit = defineEmits(['open-drawer', 'update-field', 'update-fields'])

const avatarBroken = ref(false)
watch(() => props.record.avatar, () => { avatarBroken.value = false })

function getInitials(name) {
  if (!name) return '?'
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

// ── Inline name editing ──────────────────────────────────────────────────────
// Only the editable title fields get an input; if none are editable the name
// stays read-only (no pencil shown).
const nameFields = computed(() =>
  (props.titleFields.length ? props.titleFields : [props.avatarField]).filter(
    (key) => key && props.fields[key]?.editable
  )
)

const editingName = ref(false)
const nameDraft = ref({})

function startNameEdit() {
  nameDraft.value = Object.fromEntries(
    nameFields.value.map((key) => [key, props.record[key] ?? ''])
  )
  editingName.value = true
}

function cancelName() {
  editingName.value = false
}

function saveName() {
  const changes = {}
  for (const key of nameFields.value) {
    const next = (nameDraft.value[key] ?? '').trim()
    if (next !== (props.record[key] ?? '')) changes[key] = next
  }
  if (Object.keys(changes).length) emit('update-fields', changes)
  editingName.value = false
}
</script>

<template>
  <div class="avatar-block-header">
    <!-- Avatar with edit button -->
    <div class="avatar-wrap">
      <div v-if="record.avatar && !avatarBroken" class="avatar-big">
        <img :src="record.avatar" :alt="displayName" @error="avatarBroken = true" />
      </div>
      <div v-else class="avatar-big avatar-initials">
        {{ getInitials(displayName) }}
      </div>
      <Button
        icon="pi pi-pencil"
        rounded
        severity="secondary"
        text
        size="small"
        class="avatar-edit-btn"
        title="Update photo"
        @click="$emit('open-drawer', 'avatar')"
      />
    </div>

    <!-- Name -->
    <div class="avatar-block-meta">
      <div v-if="!editingName" class="avatar-block-name-row">
        <h1 class="avatar-block-name" :title="displayName">{{ truncatedName }}</h1>
        <Button
          v-if="nameFields.length"
          icon="pi pi-pencil"
          rounded
          severity="secondary"
          text
          size="small"
          class="name-edit-btn"
          title="Edit name"
          @click="startNameEdit"
        />
      </div>

      <div v-else class="name-editor">
        <InputText
          v-for="key in nameFields"
          :key="key"
          v-model="nameDraft[key]"
          :placeholder="fields[key]?.label || 'Name'"
          size="small"
          class="name-input"
          @keydown.enter="saveName"
          @keydown.escape="cancelName"
        />
        <div class="name-editor-actions">
          <Button
            icon="pi pi-check"
            rounded
            text
            severity="success"
            size="small"
            title="Save"
            @click="saveName"
          />
          <Button
            icon="pi pi-times"
            rounded
            text
            severity="danger"
            size="small"
            title="Cancel"
            @click="cancelName"
          />
        </div>
      </div>
    </div>
  </div>

  <!-- Tags — full-width row below the avatar/name header -->
  <TagRow
    v-if="showTags"
    class="avatar-block-tags"
    :tags="record.tags || []"
    @update="$emit('update-field', { key: 'tags', value: $event })"
  />
</template>

<style scoped>
.avatar-block-header {
  display: flex;
  gap: 12px;
  padding: 10px 10px 10px;
  align-items: flex-start;
}

.avatar-wrap {
  position: relative;
  width: 56px;
  height: 56px;
  flex-shrink: 0;
}

.avatar-big {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.28);
  color: #fff;
  font-size: 18px;
  font-weight: 700;
  overflow: hidden;
}

.avatar-big img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-edit-btn {
  position: absolute !important;
  right: -6px !important;
  bottom: -6px !important;
  width: 28px !important;
  height: 28px !important;
  background: #fff !important;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.2) !important;
}

.avatar-edit-btn :deep(.p-button) {
  width: 100% !important;
  height: 100% !important;
  padding: 0 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}

.avatar-block-meta {
  flex: 1;
  min-width: 0;
}

.avatar-block-name-row {
  display: flex;
  align-items: flex-start;
  gap: 4px;
}

.avatar-block-name-row:hover .name-edit-btn,
.avatar-block-name-row:focus-within .name-edit-btn {
  opacity: 1;
}

.avatar-block-name {
  font-size: var(--crm-text-2xl);
  font-weight: 700;
  color: #1e293b;
  margin: 0;
  line-height: 1.2;
  letter-spacing: -0.01em;
  word-break: break-word;
}

.name-edit-btn {
  flex-shrink: 0;
  width: 26px !important;
  height: 26px !important;
  opacity: 0;
  transition: opacity 0.15s;
}

@media (hover: none) {
  .name-edit-btn {
    opacity: 1;
  }
}

.name-editor {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.name-input {
  width: 100%;
}

.name-input :deep(.p-inputtext) {
  font-size: 14px;
  font-weight: 600;
}

.name-editor-actions {
  display: flex;
  gap: 4px;
}

.name-editor-actions :deep(.p-button) {
  width: 28px !important;
  height: 28px !important;
}

.avatar-block-tags {
  padding: 5px 10px 10px;
}
</style>
