import { useState, useEffect, useCallback } from 'react';
import { todosApi } from '../services/api';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../context/i18nContext';
import { ITodoList, ITodoMember, ITodoAssignee } from '../types';

interface TaskFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export function TaskForm({ onSuccess, onCancel }: TaskFormProps) {
  const [lists, setLists] = useState<ITodoList[]>([]);
  const [teamMembers, setTeamMembers] = useState<ITodoMember[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    listId: '',
    assigneeId: '',
    dueDate: '',
    completed: false,
    order: 0,
  });
  const [loading, setLoading] = useState(false);
  const { currentChatbot } = useAppContext();
  const { user } = useAuth();
  const { t } = useTranslation();

  const loadOptions = useCallback(async () => {
    try {
      // Get task lists from API - using ITodoList directly
      const apiLists = await todosApi.getLists({ botId: currentChatbot?._id });
      
      // Extract team members from lists' members (using ITodoMember)
      const memberMap = new Map<string, ITodoMember>();
      apiLists.forEach((list: ITodoList) => {
        if (list.members && Array.isArray(list.members)) {
          list.members.forEach((member: ITodoMember) => {
            if (!memberMap.has(member.userId)) {
              memberMap.set(member.userId, member);
            }
          });
        }
      });

      // Also get members from chatbot users if available
      if (currentChatbot?.users && Array.isArray(currentChatbot.users)) {
        currentChatbot.users.forEach((user: any) => {
          const userId = user.id?._id || user.id || user._id || String(user);
          if (!memberMap.has(userId)) {
            // Create ITodoMember from chatbot user
            memberMap.set(userId, {
              userId: userId,
              name: user.id?.name || user.name || 'Unknown',
              email: user.id?.email || user.email || '',
              avatar: user.id?.avatar || user.avatar || '',
              color: '#3b82f6',
              role: 'member',
              addedAt: new Date().toISOString(),
            });
          }
        });
      }

      setLists(apiLists);
      setTeamMembers(Array.from(memberMap.values()));
    } catch (error) {
      console.error('Error loading options:', error);
    }
  }, [currentChatbot?._id, currentChatbot?.users]);

  useEffect(() => {
    loadOptions();
  }, [loadOptions]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      if (!formData.listId) {
        alert('Please select a task list');
        setLoading(false);
        return;
      }

      // Use API task format directly
      const taskData = {
        name: formData.name,
        listId: formData.listId,
        description: formData.description || undefined,
        dueDate: formData.dueDate || undefined,
        assignee: formData.assigneeId ? {
          userId: formData.assigneeId,
          name: teamMembers.find(m => m.userId === formData.assigneeId)?.name
        } as ITodoAssignee : undefined,
        completed: formData.completed,
        order: formData.order,
        createdBy: user?._id || user?.id || '',
        botId: currentChatbot?._id,
        owner: user?._id || user?.id || '',
      };

      await todosApi.createTask(taskData);
      onSuccess();
    } catch (error) {
      console.error('Error creating task:', error);
      alert(t('taskForm.failedToCreateTask'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Task Name
        </label>
        <input
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter task name"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          {t('taskForm.taskList')}
        </label>
        <select
          required
          value={formData.listId}
          onChange={(e) => setFormData({ ...formData, listId: e.target.value })}
          className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">{t('taskForm.selectTaskList')}</option>
          {lists.map((list) => (
            <option key={list._id || list.id} value={list._id || list.id}>
              {list.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Assignee
        </label>
        <select
          value={formData.assigneeId}
          onChange={(e) => setFormData({ ...formData, assigneeId: e.target.value })}
          className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Unassigned</option>
          {teamMembers.map((member) => (
            <option key={member.userId} value={member.userId}>
              {member.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          {t('taskForm.dueDate')}
        </label>
        <input
          type="date"
          value={formData.dueDate}
          onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
          className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          <input
            type="checkbox"
            checked={formData.completed}
            onChange={(e) => setFormData({ ...formData, completed: e.target.checked })}
            className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-blue-600 focus:ring-2 focus:ring-blue-500"
          />
          Completed
        </label>
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-900 dark:text-slate-100 rounded-lg transition-colors"
        >
          {t('common.cancel')}
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? t('taskForm.creating') : t('taskForm.createTask')}
        </button>
      </div>
    </form>
  );
}
