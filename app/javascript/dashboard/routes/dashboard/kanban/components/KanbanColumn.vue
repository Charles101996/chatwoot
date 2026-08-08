<script setup>
import { useI18n } from 'vue-i18n';
import Draggable from 'vuedraggable';
import KanbanCard from './KanbanCard.vue';

const props = defineProps({
  stage: {
    type: String,
    required: true,
  },
  conversations: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['cardMoved']);

const { t } = useI18n();

// `conversations` here is a reactive array owned by KanbanBoard (one entry
// per stage). vuedraggable mutates it in place as the user drags across
// columns, so binding `:list` directly to it keeps every column in sync
// without a separate v-model dance.
const onChange = event => {
  if (!event.added) return;

  emit('cardMoved', {
    conversation: event.added.element,
    toStage: props.stage,
  });
};
</script>

<template>
  <div
    class="flex flex-col flex-shrink-0 w-80 h-full overflow-hidden border rounded-xl border-n-weak bg-n-background"
  >
    <div
      class="flex items-center justify-between flex-shrink-0 gap-2 px-4 py-3 border-b border-n-weak"
    >
      <h3 class="text-sm font-medium truncate text-n-slate-12">
        {{ stage }}
      </h3>
      <span
        class="flex-shrink-0 px-2 py-0.5 text-xs font-medium rounded-full text-n-slate-11 bg-n-alpha-2"
      >
        {{ conversations.length }}
      </span>
    </div>

    <Draggable
      :list="conversations"
      item-key="id"
      group="kanban-stage"
      animation="200"
      ghost-class="opacity-40"
      class="flex-1 min-h-0 px-2 py-2 space-y-2 overflow-y-auto"
      @change="onChange"
    >
      <template #item="{ element }">
        <KanbanCard :conversation="element" />
      </template>
    </Draggable>

    <p
      v-if="!conversations.length"
      class="px-2 py-6 text-sm text-center text-n-slate-11"
    >
      {{ t('KANBAN.COLUMN_EMPTY_STATE') }}
    </p>
  </div>
</template>
