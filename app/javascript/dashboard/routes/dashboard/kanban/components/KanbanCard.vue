<script setup>
import { computed } from 'vue';
import { useMapGetter, useFunctionGetter } from 'dashboard/composables/store';
import ConversationCard from 'dashboard/components-next/Conversation/ConversationCard/ConversationCard.vue';

const props = defineProps({
  conversation: {
    type: Object,
    required: true,
  },
});

const contactId = computed(() => props.conversation.meta?.sender?.id);
const inboxId = computed(() => props.conversation.inbox_id);

const contact = useFunctionGetter('contacts/getContactById', contactId);
const stateInbox = useFunctionGetter('inboxes/getInboxById', inboxId);
const accountLabels = useMapGetter('labels/getLabels');
</script>

<template>
  <ConversationCard
    v-if="contact && stateInbox"
    :conversation="conversation"
    :contact="contact"
    :state-inbox="stateInbox"
    :account-labels="accountLabels"
    class="rounded-xl border border-n-weak bg-n-solid-1"
  />
</template>
