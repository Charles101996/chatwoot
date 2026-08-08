import { frontendURL } from '../../../helper/URLHelper';
import KanbanView from './KanbanView.vue';

const KANBAN_PERMISSIONS = [
  'administrator',
  'agent',
  'conversation_manage',
  'conversation_unassigned_manage',
  'conversation_participating_manage',
];

export default {
  routes: [
    {
      path: frontendURL('accounts/:accountId/kanban'),
      name: 'kanban_index',
      meta: {
        permissions: KANBAN_PERMISSIONS,
      },
      component: KanbanView,
    },
  ],
};
