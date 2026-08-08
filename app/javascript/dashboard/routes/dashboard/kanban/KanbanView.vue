<script setup>
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useStore, useMapGetter, useFunctionGetter } from 'dashboard/composables/store';
import Spinner from 'dashboard/components-next/spinner/Spinner.vue';
import KanbanBoard from './components/KanbanBoard.vue';

// Key of the CustomAttributeDefinition (attribute_model: conversation_attribute,
// attribute_display_type: list) that represents the funnel stage. Must be created
// beforehand via Settings > Custom Attributes.
const FUNNEL_STAGE_ATTRIBUTE_KEY = 'funnel_stage';

const { t } = useI18n();
const store = useStore();

const isLoading = ref(true);

const conversationAttributes = useMapGetter('attributes/getConversationAttributes');
const groupedConversations = useFunctionGetter(
  'getKanbanConversations',
  FUNNEL_STAGE_ATTRIBUTE_KEY
);

const funnelStageAttribute = computed(() =>
  conversationAttributes.value.find(
    attribute => attribute.attributeKey === FUNNEL_STAGE_ATTRIBUTE_KEY
  )
);

const stages = computed(() => funnelStageAttribute.value?.attributeValues || []);

const fetchKanbanConversations = () => {
  return store.dispatch('fetchFilteredConversations', {
    queryData: [
      {
        attribute_key: FUNNEL_STAGE_ATTRIBUTE_KEY,
        filter_operator: 'is_present',
        values: [],
        query_operator: null,
        custom_attribute_type: 'conversation_attribute',
      },
    ],
    page: 1,
  });
};

onMounted(async () => {
  isLoading.value = true;
  try {
    await store.dispatch('attributes/get');
    if (funnelStageAttribute.value) {
      await fetchKanbanConversations();
    }
  } finally {
    isLoading.value = false;
  }
});
</script>

<template>
  <div class="flex flex-col w-full h-full min-w-0 overflow-hidden">
    <div
      class="flex items-center justify-between flex-shrink-0 px-6 py-4 border-b border-n-weak"
    >
      <h1 class="text-lg font-medium text-n-slate-12">
        {{ t('KANBAN.TITLE') }}
      </h1>
    </div>

    <div
      v-if="isLoading"
      class="flex items-center justify-center flex-1 min-h-0"
    >
      <Spinner />
    </div>

    <div
      v-else-if="!funnelStageAttribute"
      class="flex items-center justify-center flex-1 min-h-0 px-6"
    >
      <p class="max-w-md text-sm text-center text-n-slate-11">
        {{ t('KANBAN.NO_ATTRIBUTE_DEFINED') }}
      </p>
    </div>

    <KanbanBoard
      v-else
      :stages="stages"
      :grouped-conversations="groupedConversations"
      class="flex-1 min-h-0"
    />
  </div>
</template>
