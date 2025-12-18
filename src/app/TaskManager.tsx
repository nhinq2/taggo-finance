import { useState, useEffect, useReducer, useCallback } from 'react';
import { Plus, Trash2, Check, Circle, ChevronDown, ChevronRight, Edit2, Calendar, Lock, Users, GripVertical, LayoutGrid, Menu, Filter } from 'lucide-react';
import { todosApi, userApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useAppContext } from '../context/AppContext';
import { useTranslation } from '../context/i18nContext';
import TaskComponent from './TaskComponent';
import { ITodoList, ITodoTask } from '../types';
import { useNavigate } from 'react-router-dom';

// Types for reducer (kept broad to avoid over-constraining dispatch)
interface TaskManagerState {
  lists: any[];
  loading: boolean;
  error: string | null;
}

type TaskManagerAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_LISTS'; payload: any[] }
  | { type: 'ADD_LIST'; payload: any }
  | { type: 'DELETE_LIST'; payload: string }
  | { type: 'UPDATE_LIST'; payload: { listId: string; updates: any } }
  | { type: 'ADD_TASK'; payload: { listId: string; task: any } }
  | { type: 'UPDATE_TASK'; payload: { listId: string; taskId: string; updates: any } }
  | { type: 'DELETE_TASK'; payload: { listId: string; taskId: string } }
  | { type: 'TOGGLE_TASK'; payload: { listId: string; taskId: string; completed: boolean } }
  | { type: 'UPDATE_SUBTASKS'; payload: { listId: string; taskId: string; subtasks: any[] } };

// Reducer function
const taskManagerReducer = (state: TaskManagerState, action: TaskManagerAction): TaskManagerState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };

    case 'SET_ERROR':
      return { ...state, error: action.payload };

    case 'SET_LISTS':
      return { ...state, lists: action.payload };

    case 'ADD_LIST':
      return { ...state, lists: [...state.lists, action.payload] };

    case 'DELETE_LIST':
      return {
        ...state,
        lists: state.lists.filter(list => (list._id || list.id) !== action.payload)
      };

    case 'UPDATE_LIST':
      return {
        ...state,
        lists: state.lists.map(list =>
          (list._id || list.id) === action.payload.listId
            ? { ...list, ...action.payload.updates }
            : list
        )
      };

    case 'ADD_TASK':
      return {
        ...state,
        lists: state.lists.map(list =>
          (list._id || list.id) === action.payload.listId
            ? { ...list, tasks: [...(list.tasks || []), action.payload.task] }
            : list
        )
      };

    case 'UPDATE_TASK':
      return {
        ...state,
        lists: state.lists.map(list =>
          (list._id || list.id) === action.payload.listId
            ? {
              ...list,
              tasks: (list.tasks || []).map((task: any) =>
                (task._id || task.id) === action.payload.taskId
                  ? { ...task, ...action.payload.updates }
                  : task
              )
            }
            : list
        )
      };

    case 'DELETE_TASK':
      return {
        ...state,
        lists: state.lists.map(list =>
          (list._id || list.id) === action.payload.listId
            ? {
              ...list,
              tasks: (list.tasks || []).filter((task: any) => (task._id || task.id) !== action.payload.taskId)
            }
            : list
        )
      };

    case 'TOGGLE_TASK':
      return {
        ...state,
        lists: state.lists.map(list =>
          (list._id || list.id) === action.payload.listId
            ? {
              ...list,
              tasks: (list.tasks || []).map((task: any) =>
                (task._id || task.id) === action.payload.taskId
                  ? { ...task, completed: action.payload.completed }
                  : task
              )
            }
            : list
        )
      };

    case 'UPDATE_SUBTASKS':
      return {
        ...state,
        lists: state.lists.map(list =>
          (list._id || list.id) === action.payload.listId
            ? {
              ...list,
              tasks: (list.tasks || []).map((task: any) =>
                (task._id || task.id) === action.payload.taskId
                  ? { ...task, subtasks: action.payload.subtasks }
                  : task
              )
            }
            : list
        )
      };

    default:
      return state;
  }
};

export default function TaskManager() {
  const { user } = useAuth();
  const { currentChatbot, app } = useAppContext();
  const { t } = useTranslation();

  // Use reducer for main state
  const [state, dispatch] = useReducer(taskManagerReducer, {
    lists: [],
    loading: true,
    error: null
  });

  const { lists, loading, error } = state;

  const [teamMembers, setTeamMembers] = useState<Array<{ id: string; name: string; email: string; avatar: string; color: string }>>([]);

  // Colors for team member avatars
  const memberColors = ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#ef4444', '#f59e0b', '#14b8a6', '#6366f1', '#a855f7'];

  // Get initials from name
  const getInitials = (name: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Load team members from API
  useEffect(() => {
    const loadTeamMembers = async () => {
      try {
        const users = currentChatbot?.users || app?.users || [];
        if (Array.isArray(users)) {
          const formattedMembers = users.map((user: any, index: number) => ({
            id: user.id?._id || String(index),
            name: user?.id?.name || user?.id?.emai,
            email: user?.id?.email || '',
            avatar: getInitials(user?.id?.name || user?.id?.email || 'U'),
            color: memberColors[index % memberColors.length]
          }));
          setTeamMembers(formattedMembers);
        }
      } catch (err: any) {
        // If user doesn't have permission (e.g., not SuperAdmin), use empty array
        // or fall back to current user only
        console.warn('Could not load team members:', err);
        if (user) {
          setTeamMembers([{
            id: user._id || user.id || '1',
            name: user.name || 'You',
            email: user.email || '',
            avatar: getInitials(user.name || 'U'),
            color: memberColors[0]
          }]);
        }
      }
    };

    loadTeamMembers();
  }, [user]);

  const [showMembersModal, setShowMembersModal] = useState(false);

  const [availableTags] = useState([
    { id: 1, name: 'Urgent', color: '#ef4444' },
    { id: 2, name: 'Important', color: '#f59e0b' },
    { id: 3, name: 'Bug', color: '#dc2626' },
    { id: 4, name: 'Feature', color: '#8b5cf6' },
    { id: 5, name: 'Design', color: '#ec4899' },
    { id: 6, name: 'Backend', color: '#3b82f6' },
    { id: 7, name: 'Frontend', color: '#14b8a6' },
    { id: 8, name: 'Documentation', color: '#6366f1' },
    { id: 9, name: 'Meeting', color: '#a855f7' },
    { id: 10, name: 'Review', color: '#06b6d4' }
  ]);

  const [viewMode, setViewMode] = useState('list'); // 'list' or 'kanban'
  const [statusFilter, setStatusFilter] = useState<'all' | 'ongoing' | 'completed'>('ongoing');
  const [ownerFilter, setOwnerFilter] = useState<'all' | 'created' | 'assigned'>('all');
  const [dueFilter, setDueFilter] = useState<'all' | 'overdue' | 'today' | 'this_week' | 'this_month' | 'no_due'>('all');
  const [userFilterId, setUserFilterId] = useState<'all' | string>('all');
  const [userFilterMode, setUserFilterMode] = useState<'both' | 'owner' | 'assignee'>('both');

  // Load task lists and tasks from API (scoped to current chatbot)
  useEffect(() => {
    const loadTasks = async () => {
      if (!user || !currentChatbot?._id) {
        dispatch({ type: 'SET_LOADING', payload: false });
        dispatch({ type: 'SET_LISTS', payload: [] });
        return;
      }

      try {
        dispatch({ type: 'SET_LOADING', payload: true });
        dispatch({ type: 'SET_ERROR', payload: null });

        // Load task lists for this chatbot
        const taskLists = await todosApi.getLists({
          owner: user._id || user.id,
          botId: currentChatbot._id,
        });

        // Load all tasks for each list
        const listsWithTasks = await Promise.all(
          (Array.isArray(taskLists) ? taskLists : []).map(async (list: ITodoList) => {
            try {
              const tasks = await todosApi.getTasks({ listId: list._id || list.id, botId: currentChatbot._id });
              // Guard by botId in case backend doesn't filter perfectly
              const filteredTasks = (Array.isArray(tasks) ? tasks : []).filter((task: ITodoTask) => {
                const rawBotId = (task as any).botId;
                const taskBotId =
                  rawBotId && typeof rawBotId === 'object'
                    ? (rawBotId as any)._id || (rawBotId as any).id
                    : rawBotId;

                if (!taskBotId || !currentChatbot._id) return true;
                return String(taskBotId) === String(currentChatbot._id);
              });

              return {
                ...list,
                id: list._id || list.id,
                tasks: filteredTasks.map((task: ITodoTask) => ({
                  ...task,
                  id: task._id || task.id,
                  listId: list._id || list.id,
                  assignee: (task as any).assignee?.userId || task.assignee,
                  tags: task.tags || [],
                  subtasks: task.subtasks || [],
                })),
              };
            } catch (err) {
              console.error(`Error loading tasks for list ${list._id || list.id}:`, err);
              return {
                ...list,
                id: list._id || list.id,
                tasks: [],
              };
            }
          })
        );

        dispatch({ type: 'SET_LISTS', payload: listsWithTasks });
      } catch (err: any) {
        console.error('Error loading tasks:', err);
        dispatch({
          type: 'SET_ERROR',
          payload: err.response?.data?.error || err.message || 'Failed to load tasks',
        });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    loadTasks();
  }, [user, currentChatbot?._id]);

  const [newListName, setNewListName] = useState('');
  const [showNewList, setShowNewList] = useState(false);
  const [editingList, setEditingList] = useState(null);
  const [selectedTask, setSelectedTask] = useState<{ task: any; listId: any; list: any } | null>(null);
  const [showPrivacyMenu, setShowPrivacyMenu] = useState(null);
  const [newTaskText, setNewTaskText] = useState<Record<string, string>>({});
  const [draggedTask, setDraggedTask] = useState<any>(null);
  void draggedTask;
  void setDraggedTask;

  const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444'];

  const addList = useCallback(async () => {
    if (newListName.trim() && user && currentChatbot?._id) {
      try {
        const newList = await todosApi.createList({
          name: newListName,
          color: colors[lists.length % colors.length],
          privacy: 'private',
          owner: user._id || user.id,
          order: lists.length,
          botId: currentChatbot._id,
          appId: app?._id,
        });
        dispatch({
          type: 'ADD_LIST',
          payload: {
            ...newList,
            id: newList._id || newList.id,
            collapsed: false,
            sharedWith: [],
            tasks: []
          }
        });
        setNewListName('');
        setShowNewList(false);
      } catch (err: any) {
        console.error('Error creating list:', err);
        dispatch({ type: 'SET_ERROR', payload: err.response?.data?.error || err.message || 'Failed to create list' });
      }
    }
  }, [newListName, lists.length, user, currentChatbot, app]);

  const deleteList = async (listId: string) => {
    const list = lists.find(l => (l._id || l.id) === listId);
    const listName = list?.name || 'this list';
    
    if (!window.confirm(t('taskManager.deleteListConfirm', { name: listName }))) {
      return;
    }

    try {
      await todosApi.deleteList(listId);
      dispatch({ type: 'DELETE_LIST', payload: listId });
    } catch (err: any) {
      console.error('Error deleting list:', err);
      dispatch({ type: 'SET_ERROR', payload: err.response?.data?.error || err.message || t('taskManager.failedToDeleteList') });
    }
  };

  const toggleListCollapse = useCallback(async (listId: string) => {
    const list = lists.find(l => (l._id || l.id) === listId);
    if (!list) return;

    const newCollapsed = !list.collapsed;
    try {
      await todosApi.updateList(listId, { collapsed: newCollapsed });
      dispatch({ type: 'UPDATE_LIST', payload: { listId, updates: { collapsed: newCollapsed } } });
    } catch (err: any) {
      console.error('Error updating list:', err);
      // Revert on error
      dispatch({ type: 'UPDATE_LIST', payload: { listId, updates: { collapsed: list.collapsed } } });
    }
  }, [lists]);

  const updateListPrivacy = async (listId: string, privacy: string) => {
    try {
      await todosApi.updateList(listId, { privacy });
      dispatch({
        type: 'UPDATE_LIST',
        payload: {
          listId,
          updates: {
            privacy,
            sharedWith: privacy === 'private' ? [] : lists.find(l => (l._id || l.id) === listId)?.sharedWith || []
          }
        }
      });
      setShowPrivacyMenu(null);
    } catch (err: any) {
      console.error('Error updating list privacy:', err);
      dispatch({ type: 'SET_ERROR', payload: err.response?.data?.error || err.message || 'Failed to update list privacy' });
    }
  };

  const toggleShareWithMember = useCallback(async (listId: string, memberId: string) => {
    const list = lists.find(l => (l._id || l.id) === listId);
    if (!list) return;

    const sharedWith = list.sharedWith?.includes(memberId)
      ? list.sharedWith.filter((id: string | number) => String(id) !== String(memberId))
      : [...(list.sharedWith || []), memberId];

    try {
      // Convert sharedWith IDs to member objects
      const members = sharedWith
        .map((id: string | number) => {
          const member = teamMembers.find(m => String(m.id) === String(id));
          if (!member) return null;

          // Check if member already exists in list.members to preserve role and addedAt
          const existingMember = list.members?.find((m: any) => {
            const existingId = typeof m.userId === 'string' ? m.userId : m.userId?._id || m.userId?.id;
            return String(existingId) === String(id);
          });

          return {
            userId: id,
            name: member.name,
            email: member.email,
            avatar: member.avatar,
            color: member.color,
            role: existingMember?.role || 'editor',
            addedAt: existingMember?.addedAt || new Date()
          };
        })
        .filter(Boolean); // Remove any null entries

      await todosApi.updateList(listId, { members });
      dispatch({ type: 'UPDATE_LIST', payload: { listId, updates: { sharedWith, members } } });
    } catch (err: any) {
      console.error('Error updating list members:', err);
      dispatch({ type: 'SET_ERROR', payload: err.response?.data?.error || err.message || t('taskManager.failedToUpdateListMembers') });
    }
  }, [lists, teamMembers]);

  const addTask = async (listId: string) => {
    const text = newTaskText[listId] || '';
    if (text && text.trim() && user) {
      try {
        const list = lists.find(l => (l._id || l.id) === listId);
        if (!list) return;

        const newTask = await todosApi.createTask({
          name: text.trim(),
          listId: listId,
          completed: false,
          createdBy: user._id || user.id,
          order: list.tasks.length,
          botId: currentChatbot?._id,
          appId: app?._id,
          owner: user._id || user.id,
        });

        dispatch({
          type: 'ADD_TASK',
          payload: {
            listId,
            task: {
              ...newTask,
              id: newTask._id || newTask.id,
              assignee: (newTask as any)?.assignee?.userId || newTask.assignee || null,
              tags: newTask.tags || [],
              subtasks: newTask.subtasks || []
            }
          }
        });
        setNewTaskText({ ...newTaskText, [listId]: '' });
      } catch (err: any) {
        console.error('Error creating task:', err);
        dispatch({ type: 'SET_ERROR', payload: err.response?.data?.error || err.message || 'Failed to create task' });
      }
    }
  };

  const toggleTask = useCallback(async (listId: string, taskId: string) => {
    const list = lists.find(l => (l._id || l.id) === listId);
    const task = list?.tasks.find((t: any) => (t._id || t.id) === taskId);
    if (!task) return;

    const newCompleted = !task.completed;
    try {
      await todosApi.updateTask(taskId, {
        completed: newCompleted,
        completedAt: newCompleted ? new Date() : undefined
      });
      dispatch({ type: 'TOGGLE_TASK', payload: { listId, taskId, completed: newCompleted } });
    } catch (err: any) {
      console.error('Error updating task:', err);
      // Revert on error
      dispatch({ type: 'TOGGLE_TASK', payload: { listId, taskId, completed: task.completed } });
    }
  }, [lists]);

  const deleteTask = async (listId: string, taskId: string) => {
    try {
      await todosApi.deleteTask(taskId);
      dispatch({ type: 'DELETE_TASK', payload: { listId, taskId } });
    } catch (err: any) {
      console.error('Error deleting task:', err);
      dispatch({ type: 'SET_ERROR', payload: err.response?.data?.error || err.message || t('taskManager.failedToDeleteTask') });
    }
  };

  const updateTask = useCallback(async (listId: string, taskId: string, updates: any) => {
    try {
      await todosApi.updateTask(taskId, updates);
      dispatch({ type: 'UPDATE_TASK', payload: { listId, taskId, updates } });
    } catch (err: any) {
      console.error('Error updating task:', err);
      dispatch({ type: 'SET_ERROR', payload: err.response?.data?.error || err.message || 'Failed to update task' });
    }
  }, []);

  const updateListName = async (listId: string, newName: string) => {
    if (newName.trim()) {
      try {
        await todosApi.updateList(listId, { name: newName });
        dispatch({ type: 'UPDATE_LIST', payload: { listId, updates: { name: newName } } });
      } catch (err: any) {
        console.error('Error updating list name:', err);
        dispatch({ type: 'SET_ERROR', payload: err.response?.data?.error || err.message || t('taskManager.failedToUpdateListName') });
      }
    }
    setEditingList(null);
  };

  const getTaskStats = (tasks: any[]) => {
    const completed = tasks.filter((t: any) => t.completed).length;
    const total = tasks.length;
    return { completed, total };
  };

  const isOverdue = (dueDate: string | undefined) => {
    if (!dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    return due < today;
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    date.setHours(0, 0, 0, 0);

    if (date.getTime() === today.getTime()) return t('common.today');
    if (date.getTime() === tomorrow.getTime()) return t('common.tomorrow');

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getAssigneeName = (assignee: any) => {
    if (!assignee) return null;
    const assigneeId = typeof assignee === 'object' ? assignee.userId : assignee;
    const member = teamMembers.find(m => m.id === assigneeId);
    return member;
  };


  const toggleTaskTag = useCallback(async (listId: string, taskId: string, tagId: number) => {
    const list = lists.find(l => (l._id || l.id) === listId);
    const task = list?.tasks.find((t: any) => (t._id || t.id) === taskId);
    if (!task) return;

    // Get tag info from availableTags
    const tagInfo = availableTags.find(t => t.id === tagId);
    if (!tagInfo) {
      console.error('Tag not found:', tagId);
      return;
    }

    // Normalize existing tags - handle both object format and ID format
    const existingTags = (task.tags || []).map((tag: any) => {
      if (typeof tag === 'number') {
        // If it's just an ID, find the tag info
        const info = availableTags.find(t => t.id === tag);
        return info ? { tagId: info.id, name: info.name, color: info.color } : null;
      }
      // If it's already an object, ensure it has the right structure
      return { tagId: tag.tagId || tag.id, name: tag.name, color: tag.color };
    }).filter(Boolean);

    // Check if tag is already in the task
    const tagExists = existingTags.some((t: any) => t.tagId === tagId);

    // Toggle the tag
    const updatedTags = tagExists
      ? existingTags.filter((t: any) => t.tagId !== tagId)
      : [...existingTags, { tagId: tagInfo.id, name: tagInfo.name, color: tagInfo.color }];

    try {
      await todosApi.updateTask(taskId, { tags: updatedTags });
      dispatch({ type: 'UPDATE_TASK', payload: { listId, taskId, updates: { tags: updatedTags } } });
    } catch (err: any) {
      console.error('Error updating task tags:', err);
      dispatch({ type: 'SET_ERROR', payload: err.response?.data?.error || err.message || t('taskManager.failedToUpdateTaskTags') });
    }
  }, [lists, availableTags]);

  const getTagById = (tagId: number) => {
    return availableTags.find(t => t.id === tagId);
  };

  // Remove client-only `id` field before sending subtasks to API
  const normalizeSubtasksForApi = (subtasks: any[]) =>
    (subtasks || []).map(({ id, ...rest }) => rest);

  const addSubtask = async (listId: string, taskId: string, subtaskText: string) => {
    if (!subtaskText.trim()) return;

    const list = lists.find(l => (l._id || l.id) === listId);
    const task = list?.tasks.find((t: any) => (t._id || t.id) === taskId);
    if (!task) return;

    const newSubtasks = [...(task.subtasks || []), {
      text: subtaskText.trim(),
      completed: false
    }];

    try {
      const apiSubtasks = normalizeSubtasksForApi(newSubtasks);
      await todosApi.updateTask(taskId, { subtasks: apiSubtasks });
      dispatch({
        type: 'UPDATE_SUBTASKS',
        payload: {
          listId,
          taskId,
          // Ensure each subtask has a stable client-side id for UI interactions
          subtasks: apiSubtasks.map((st, idx) => ({
            ...st,
            id: (st as any).id || (st as any)._id || Date.now() + idx,
          })),
        }
      });
    } catch (err: any) {
      console.error('Error adding subtask:', err);
      dispatch({ type: 'SET_ERROR', payload: err.response?.data?.error || err.message || 'Failed to add subtask' });
    }
  };

  const addMultipleSubtasks = useCallback(async (listId: string, taskId: string, text: string) => {
    // Split by comma and filter out empty strings
    const subtaskTexts = text
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    if (subtaskTexts.length === 0) return;

    const list = lists.find(l => (l._id || l.id) === listId);
    const task = list?.tasks.find((t: any) => (t._id || t.id) === taskId);
    if (!task) return;

    // Add all new subtasks at once
    const newSubtasks = [
      ...(task.subtasks || []),
      ...subtaskTexts.map(text => ({
        text,
        completed: false
      }))
    ];

    try {
      const apiSubtasks = normalizeSubtasksForApi(newSubtasks);
      await todosApi.updateTask(taskId, { subtasks: apiSubtasks });
      dispatch({
        type: 'UPDATE_SUBTASKS',
        payload: {
          listId,
          taskId,
          subtasks: apiSubtasks.map((st, idx) => ({
            ...st,
            id: (st as any).id || (st as any)._id || Date.now() + idx,
          })),
        },
      });
    } catch (err: any) {
      console.error('Error adding subtasks:', err);
      dispatch({ type: 'SET_ERROR', payload: err.response?.data?.error || err.message || t('taskManager.failedToAddSubtasks') });
    }
  }, [lists]);

  const toggleSubtask = async (listId: string, taskId: string, subtaskId: number) => {
    const list = lists.find(l => (l._id || l.id) === listId);
    const task = list?.tasks.find((t: any) => (t._id || t.id) === taskId);
    if (!task || !task.subtasks) return;

    const updatedSubtasks = task.subtasks.map((st: any) =>
      (st.id || st._id) === subtaskId ? { ...st, completed: !st.completed } : st
    );

    try {
      const apiSubtasks = normalizeSubtasksForApi(updatedSubtasks);
      await todosApi.updateTask(taskId, { subtasks: apiSubtasks });
      dispatch({
        type: 'UPDATE_SUBTASKS',
        payload: {
          listId,
          taskId,
          subtasks: updatedSubtasks,
        },
      });
    } catch (err: any) {
      console.error('Error toggling subtask:', err);
    }
  };

  const deleteSubtask = useCallback(async (listId: string, taskId: string, subtaskId: number) => {
    const list = lists.find(l => (l._id || l.id) === listId);
    const task = list?.tasks.find((t: any) => (t._id || t.id) === taskId);
    if (!task || !task.subtasks) return;

    const updatedSubtasks = task.subtasks.filter((st: any) => (st.id || st._id) !== subtaskId);

    try {
      const apiSubtasks = normalizeSubtasksForApi(updatedSubtasks);
      await todosApi.updateTask(taskId, { subtasks: apiSubtasks });
      dispatch({
        type: 'UPDATE_SUBTASKS',
        payload: {
          listId,
          taskId,
          subtasks: updatedSubtasks,
        },
      });
    } catch (err: any) {
      console.error('Error deleting subtask:', err);
    }
  }, [lists]);

  const getSubtaskProgress = (subtasks: any[]) => {
    if (!subtasks || subtasks.length === 0) return null;
    const completed = subtasks.filter((st: any) => st.completed).length;
    return { completed, total: subtasks.length };
  };

  const handleDragStart = (e: React.DragEvent, task: any, listId: string) => {
    setDraggedTask({ task, fromListId: listId });
    e.dataTransfer.effectAllowed = 'move';
  };

  const navigate = useNavigate();


  const TaskCard = ({ task, listId, list }: { task: any; listId: string; list: any }) => {
    const assignee = getAssigneeName(task.assignee);
    const subtaskProgress = getSubtaskProgress(task.subtasks);

    return (
      <div
        draggable
        onDragStart={(e) => handleDragStart(e, task, listId)}
        className="group"
      >
        <div
          onClick={() => setSelectedTask({ task, listId, list })}
          className="flex items-start gap-2 p-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-sm transition-all cursor-pointer"
        >
          <GripVertical size={16} className="text-slate-400 dark:text-slate-500 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />

          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleTask(listId, task._id || task.id);
            }}
            className="flex-shrink-0 mt-0.5"
          >
            {task.completed ? (
              <div className="w-5 h-5 rounded flex items-center justify-center text-white transition-all" style={{ backgroundColor: list.color }}>
                <Check size={14} />
              </div>
            ) : (
              <Circle size={20} className="text-slate-300 hover:text-slate-400 transition-colors" />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <div className={`${task.completed ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-700 dark:text-slate-200'} break-words font-medium`}>
              {task.name}
            </div>

            {task.description && (
              <div className={`mt-1.5 text-sm ${task.completed ? 'text-slate-300 dark:text-slate-600 line-through' : 'text-slate-500 dark:text-slate-400'} break-words line-clamp-2`}>
                {task.description}
              </div>
            )}

            {subtaskProgress && (
              <div className="mt-1.5 flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${(subtaskProgress.completed / subtaskProgress.total) * 100}%`,
                      backgroundColor: list.color
                    }}
                  />
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {subtaskProgress.completed}/{subtaskProgress.total}
                </span>
              </div>
            )}

            <div className="flex items-center gap-2 mt-2 flex-wrap">
              {assignee && (
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-medium"
                    style={{ backgroundColor: assignee.color }}
                  >
                    {assignee.avatar}
                  </div>
                </div>
              )}

              {task.dueDate && (
                <div className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded ${isOverdue(task.dueDate) && !task.completed
                  ? 'bg-red-100 text-red-700 font-medium'
                  : 'bg-slate-100 text-slate-600'
                  }`}>
                  <Calendar size={12} />
                  <span>{formatDate(task.dueDate)}</span>
                </div>
              )}

              {task.tags.map((tagId: number) => {
                const tag = getTagById(tagId);
                return tag ? (
                  <span
                    key={tagId}
                    className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium text-white"
                    style={{ backgroundColor: tag.color }}
                  >
                    {tag.name}
                  </span>
                ) : null;
              })}
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              deleteTask(listId, task._id || task.id);
            }}
            className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-600 transition-all flex-shrink-0"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    );
  };

  // Get current task for sheet if one is selected
  const currentTaskForSheet = selectedTask
    ? (() => {
      const selectedListId =
        (selectedTask.listId as any)?._id || (selectedTask.listId as any)?.id || selectedTask.listId;
      const list = lists.find(l => (l._id || l.id) === selectedListId);
      return list?.tasks?.find(
        (t: any) => (t._id || t.id) === (selectedTask.task._id || selectedTask.task.id),
      );
    })()
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-6 relative">
      <div className={`max-w-7xl mx-auto flex gap-6 transition-all duration-300 ${selectedTask ? 'mr-[480px]' : ''}`}>
        {/* Left sidebar filters + quick actions */}
        <div className="w-64 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex-shrink-0 flex flex-col">
          <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter size={18} className="text-slate-500 dark:text-slate-400" />
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{t('taskManager.filters')}</span>
            </div>
            <button
              onClick={() => setShowNewList(true)}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
            >
              <Plus size={12} />
              <span>{t('taskManager.newList')}</span>
            </button>
          </div>
          <div className="p-3 space-y-4 flex-1 overflow-auto">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500 mb-1">
                {t('taskManager.status.title')}
              </div>
              <div className="space-y-1">
                {[
                  { value: 'all' as const, label: t('taskManager.status.all') },
                  { value: 'ongoing' as const, label: t('taskManager.status.ongoing') },
                  { value: 'completed' as const, label: t('taskManager.status.completed') },
                ].map((filter) => (
                  <button
                    key={filter.value}
                    onClick={() => setStatusFilter(filter.value)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${statusFilter === filter.value
                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                  >
                    <span>{filter.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
                {t('taskManager.ownership.title')}
              </div>
              <div className="space-y-2">
                <div className="space-y-1">
                  {[
                    { value: 'all' as const, label: t('taskManager.ownership.all') },
                    { value: 'created' as const, label: t('taskManager.ownership.createdByMe') },
                    { value: 'assigned' as const, label: t('taskManager.ownership.assignedToMe') },
                  ].map((filter) => (
                    <button
                      key={filter.value}
                      onClick={() => setOwnerFilter(filter.value)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${ownerFilter === filter.value
                          ? 'bg-violet-50 text-violet-600 font-medium dark:bg-violet-900/30 dark:text-violet-400'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                    >
                      <span>{filter.label}</span>
                    </button>
                  ))}
                  <div className="space-y-1 border-t border-slate-200 my-3" />
                  <button
                    onClick={() => setUserFilterId('all')}
                    className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-xs transition-colors ${userFilterId === 'all'
                      ? 'bg-violet-50 text-violet-600 font-medium dark:bg-violet-900/30 dark:text-violet-400'
                      : 'text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                  >
                    <span>{t('taskManager.ownership.allUsers')}</span>
                  </button>
                  {teamMembers.map(member => (
                    <button
                      key={member.id}
                      onClick={() => setUserFilterId(String(member.id))}
                      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-xs transition-colors ${userFilterId === String(member.id)
                        ? 'bg-violet-50 text-violet-600 font-medium dark:bg-violet-900/30 dark:text-violet-400'
                        : 'text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                    >
                      <div
                        className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-medium"
                        style={{ backgroundColor: member.color }}
                      >
                        {member.avatar}
                      </div>
                      <span className="truncate">{member.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
                {t('taskManager.dueDate.title')}
              </div>
              <div className="space-y-1">
                {[
                  { value: 'all' as const, label: t('taskManager.dueDate.all'), activeClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' },
                  { value: 'overdue' as const, label: t('taskManager.dueDate.overdue'), activeClass: 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400' },
                  { value: 'today' as const, label: t('taskManager.dueDate.dueToday'), activeClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' },
                  { value: 'this_week' as const, label: t('taskManager.dueDate.dueThisWeek'), activeClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' },
                  { value: 'this_month' as const, label: t('taskManager.dueDate.dueThisMonth'), activeClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' },
                  { value: 'no_due' as const, label: t('taskManager.dueDate.noDueDate'), activeClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' },
                ].map((filter) => (
                  <button
                    key={filter.value}
                    onClick={() => setDueFilter(filter.value)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${dueFilter === filter.value
                        ? `${filter.activeClass} font-medium`
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                  >
                    <span>{filter.label}</span>
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Main content */}
        <div className="flex-1">
          <div className="mb-8 flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold text-slate-800 mb-2">{t('taskManager.title')}</h1>
              <p className="text-slate-600">{t('taskManager.subtitle')}</p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 bg-white dark:bg-slate-800 rounded-lg p-1 border border-slate-200 dark:border-slate-700">
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded transition-colors ${viewMode === 'list'
                    ? 'bg-blue-100 text-blue-600 '
                    : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  title="List View"
                >
                  <Menu size={18} />
                </button>
                <button
                  onClick={() => navigate('/gantt')}
                  className={`p-2 rounded transition-colors ${viewMode === 'kanban'
                    ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  title="Gantt Chart View"
                >
                  <LayoutGrid size={18} />
                </button>
              </div>

              <button
                onClick={() => setShowMembersModal(true)}
                className="flex items-center gap-2 px-3 py-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <Users size={20} className="text-slate-600" />
                <span className="px-2 py-0.5 bg-slate-200 text-slate-700 rounded-full text-sm font-medium">
                  {teamMembers.length}
                </span>
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center justify-between">
              <span>{error}</span>
              <button
                onClick={() => dispatch({ type: 'SET_ERROR', payload: null })}
                className="ml-2 text-red-500 hover:text-red-700"
              >
                ×
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-slate-600">Loading tasks...</div>
            </div>
          ) : (
            <div className="space-y-4">
              {lists.map(list => {
                const stats = getTaskStats(list.tasks || []);
                const currentUserId = user ? (user._id || user.id) : null;

                // Common date values for due-date filtering
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const endOfWeek = new Date(today);
                endOfWeek.setDate(endOfWeek.getDate() + 7);
                const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
                endOfMonth.setHours(23, 59, 59, 999);

                const filteredTasks = (list.tasks || []).filter((task: any) => {
                  // Status filter
                  if (statusFilter === 'ongoing' && task.completed) return false;
                  if (statusFilter === 'completed' && !task.completed) return false;

                  // Ownership filter relative to current user
                  if (currentUserId && ownerFilter !== 'all') {
                    const createdById = task.createdBy || task.created_by;
                    const assigneeId = typeof task.assignee === 'object'
                      ? task.assignee?.userId
                      : task.assignee;

                    if (ownerFilter === 'created') {
                      if (!createdById || String(createdById) !== String(currentUserId)) {
                        return false;
                      }
                    }

                    if (ownerFilter === 'assigned') {
                      if (!assigneeId || String(assigneeId) !== String(currentUserId)) {
                        return false;
                      }
                    }
                  }

                  // Due date filter
                  if (dueFilter !== 'all') {
                    const hasDue = !!task.dueDate;
                    if (!hasDue && dueFilter !== 'no_due') {
                      return false;
                    }

                    if (hasDue) {
                      const due = new Date(task.dueDate);
                      due.setHours(0, 0, 0, 0);

                      if (dueFilter === 'overdue' && !(due < today && !task.completed)) {
                        return false;
                      }
                      if (dueFilter === 'today' && due.getTime() !== today.getTime()) {
                        return false;
                      }
                      if (dueFilter === 'this_week' && (due < today || due > endOfWeek)) {
                        return false;
                      }
                      if (dueFilter === 'this_month' && (due < today || due > endOfMonth)) {
                        return false;
                      }
                    } else if (dueFilter === 'no_due' && hasDue) {
                      return false;
                    }
                  }

                  // User filter (owner / assignee by selected user)
                  if (userFilterId !== 'all') {
                    const createdById = task.createdBy || task.created_by;
                    const assigneeId = typeof task.assignee === 'object'
                      ? task.assignee?.userId
                      : task.assignee;

                    const matchesOwner = createdById && String(createdById) === String(userFilterId);
                    const matchesAssignee = assigneeId && String(assigneeId) === String(userFilterId);

                    if (userFilterMode === 'owner' && !matchesOwner) {
                      return false;
                    }
                    if (userFilterMode === 'assignee' && !matchesAssignee) {
                      return false;
                    }
                    if (userFilterMode === 'both' && !(matchesOwner || matchesAssignee)) {
                      return false;
                    }
                  }

                  return true;
                });
                return (
                  <div key={list._id || list.id} className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                    <div className="p-4 flex items-center justify-between" style={{ borderLeft: `4px solid ${list.color}` }}>
                      <div className="flex items-center gap-3 flex-1">
                        <button
                          onClick={() => toggleListCollapse(list._id || list.id)}
                          className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400 transition-colors"
                        >
                          {list.collapsed ? <ChevronRight size={20} /> : <ChevronDown size={20} />}
                        </button>

                        {editingList === (list._id || list.id) ? (
                          <input
                            type="text"
                            defaultValue={list.name}
                            autoFocus
                            onBlur={(e) => updateListName(list._id || list.id, (e.target as HTMLInputElement).value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') updateListName(list._id || list.id, (e.target as HTMLInputElement).value);
                              if (e.key === 'Escape') setEditingList(null);
                            }}
                            className="text-xl font-semibold text-slate-800 dark:text-slate-200 bg-transparent border-b-2 border-blue-500 outline-none px-1"
                          />
                        ) : (
                          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200">{list.name}</h2>
                        )}

                        <span className="text-sm text-slate-500 dark:text-slate-400">
                          {stats.completed}/{stats.total}
                        </span>

                        <div className="relative">
                          <button
                            onClick={() => setShowPrivacyMenu(showPrivacyMenu === list.id ? null : list.id)}
                            className={`p-1.5 rounded transition-colors ${list.privacy === 'private'
                              ? 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                              : 'text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30'
                              }`}
                            title={list.privacy === 'private' ? 'Private' : 'Shared'}
                          >
                            {list.privacy === 'private' ? <Lock size={16} /> : <Users size={16} />}
                          </button>

                          {showPrivacyMenu === (list._id || list.id) && (
                            <div className="absolute top-full left-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 z-50">
                              <div className="p-2">
                                <button
                                  onClick={() => updateListPrivacy(list._id || list.id, 'private')}
                                  className={`w-full flex items-center gap-3 px-3 py-2 rounded hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors ${list.privacy === 'private' ? 'bg-slate-100 dark:bg-slate-700' : ''
                                    }`}
                                >
                                  <Lock size={18} className="text-slate-600 dark:text-slate-400" />
                                  <div className="text-left flex-1">
                                    <div className="font-medium text-slate-800 dark:text-slate-200">{t('taskManager.privacy.private')}</div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400">{t('taskManager.privacy.privateDesc')}</div>
                                  </div>
                                  {list.privacy === 'private' && (
                                    <Check size={16} className="text-blue-600 dark:text-blue-400" />
                                  )}
                                </button>

                                <button
                                  onClick={() => updateListPrivacy(list._id || list.id, 'shared')}
                                  className={`w-full flex items-center gap-3 px-3 py-2 rounded hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors ${list.privacy === 'shared' ? 'bg-slate-100 dark:bg-slate-700' : ''
                                    }`}
                                >
                                  <Users size={18} className="text-blue-600 dark:text-blue-400" />
                                  <div className="text-left flex-1">
                                    <div className="font-medium text-slate-800 dark:text-slate-200">{t('taskManager.privacy.shared')}</div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400">{t('taskManager.privacy.sharedDesc')}</div>
                                  </div>
                                  {list.privacy === 'shared' && (
                                    <Check size={16} className="text-blue-600 dark:text-blue-400" />
                                  )}
                                </button>

                                {list.privacy === 'shared' && (
                                  <>
                                    <div className="border-t border-slate-200 dark:border-slate-700 my-2"></div>
                                    <div className="px-3 py-2">
                                      <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">Shared with:</div>
                                      <div className="space-y-1 max-h-48 overflow-y-auto">
                                        {teamMembers.length === 0 ? (
                                          <div className="text-xs text-slate-500 dark:text-slate-400 py-2">No team members available</div>
                                        ) : (
                                          teamMembers.map(member => (
                                            <label key={member.id} className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 p-1 rounded">
                                              <input
                                                type="checkbox"
                                                checked={list.sharedWith?.some((id: string | number) => String(id) === String(member.id))}
                                                onChange={() => toggleShareWithMember(list._id || list.id, member.id)}
                                                className="rounded text-blue-600"
                                              />
                                              <div
                                                className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0"
                                                style={{ backgroundColor: member.color }}
                                              >
                                                {member.avatar}
                                              </div>
                                              <span className="text-sm text-slate-700 dark:text-slate-300 truncate">{member.name}</span>
                                            </label>
                                          ))
                                        )}
                                      </div>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditingList(list._id || list.id)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => deleteList(list._id || list.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    {!list.collapsed && (
                      <div className="px-4 pb-4">
                        <div className="space-y-2">
                          {filteredTasks.map((task: any) => (
                            <TaskCard key={task._id || task.id} task={task} listId={list._id || list.id} list={list} />
                          ))}
                        </div>

                        <div className="mt-3 flex gap-2">
                          <input
                            type="text"
                            placeholder={t('taskManager.addTask')}
                            value={newTaskText[list._id || list.id] || ''}
                            onChange={(e) =>
                              setNewTaskText({
                                ...newTaskText,
                                [list._id || list.id]: (e.target as HTMLInputElement).value
                              })
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') addTask(list._id || list.id);
                            }}
                            className="flex-1 px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                          <button
                            onClick={() => addTask(list._id || list.id)}
                            className="px-4 py-2 text-white rounded-lg hover:opacity-90 transition-opacity"
                            style={{ backgroundColor: list.color }}
                          >
                            <Plus size={20} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {showNewList ? (
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder={t('taskManager.listName')}
                      value={newListName}
                      autoFocus
                      onChange={(e) => setNewListName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') addList();
                        if (e.key === 'Escape') {
                          setShowNewList(false);
                          setNewListName('');
                        }
                      }}
                      className="flex-1 px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                      onClick={addList}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      {t('common.add')}
                    </button>
                    <button
                      onClick={() => {
                        setShowNewList(false);
                        setNewListName('');
                      }}
                      className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      {t('common.cancel')}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowNewList(true)}
                  className="w-full p-4 border-2 border-dashed border-slate-300 rounded-lg text-slate-600 hover:border-slate-400 hover:text-slate-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Plus size={20} />
                  <span>{t('taskManager.addNewList')}</span>
                </button>
              )}
            </div>
          )}
        </div>

      </div>

      {/* Task Detail Sheet */}
      {selectedTask && currentTaskForSheet && (
        <TaskComponent
          task={currentTaskForSheet}
          listId={selectedTask.listId}
          onClose={() => setSelectedTask(null)}
          onUpdateTask={updateTask}
          onToggleSubtask={toggleSubtask}
          onDeleteSubtask={deleteSubtask}
          onAddSubtask={addSubtask}
          onAddMultipleSubtasks={addMultipleSubtasks}
          onToggleTaskTag={toggleTaskTag}
          onDeleteTask={deleteTask}
          getAssigneeName={getAssigneeName}
          getTagById={getTagById}
          teamMembers={teamMembers}
          availableTags={availableTags}
        />
      )}
    </div>
  );
}