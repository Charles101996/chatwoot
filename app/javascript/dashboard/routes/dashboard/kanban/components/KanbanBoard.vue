<script setup>
import { reactive, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useStore } from 'dashboard/composables/store';
import { useAlert } from 'dashboard/composables';
import KanbanColumn from './KanbanColumn.vue';

const props = defineProps({
  stages: {
    type: Array,
    required: true,
  },
  groupedConversations: {
    type: Object,
    required: true,
  },
});

const { t } = useI18n();
const store = useStore();

// Local, per-stage reactive copy that vuedraggable is allowed to mutate
// directly while the user drags. It's re-derived from the store-backed
// `groupedConversations` prop whenever that changes (new fetch, a
// successful move, a websocket update, or a rollback after a failed move),
// which keeps every column consistent from one shared source of truth
// instead of each column tracking its own local state independently.
const cloneGrouped = () =>
  Object.fromEntries(
    props.stages.map(stage => [
      stage,
      [...(props.groupedConversations[stage] || [])],
    ])
  );

const localGrouped = reactive(cloneGrouped());

const syncLocalGrouped = () => {
  const fresh = cloneGrouped();
  props.stages.forEach(stage => {
    localGrouped[stage] = fresh[stage];
  });
};

watch(() => [props.stages, props.groupedConversations], syncLocalGrouped);

const handleCardMoved = async ({ conversation, toStage }) => {
  const fromStage = conversation.custom_attributes?.funnel_stage;
  if (fromStage === toStage) return;

  try {
    await store.dispatch('updateCustomAttributes', {
      conversationId: conversation.id,
      // The custom_attributes update endpoint replaces the whole jsonb hash,
      // so existing keys have to be merged in here to avoid wiping out any
      // other custom attribute already set on the conversation.
      customAttributes: {
        ...conversation.custom_attributes,
        funnel_stage: toStage,
      },
    });
  } catch (error) {
    useAlert(t('KANBAN.MOVE_ERROR'));
    // The store was never updated, so re-deriving from `groupedConversations`
    // snaps every column back to where it was before the drag.
    syncLocalGrouped();
  }
};
</script>

<template>
  <div class="flex h-full min-h-0 gap-4 px-6 py-4 overflow-x-auto">
    <KanbanColumn
      v-for="stage in stages"
      :key="stage"
      :stage="stage"
      :conversations="localGrouped[stage] || []"
      @card-moved="handleCardMoved"
    />
  </div>
</template>
