import { useEffect, useState, useCallback } from 'react';
import { todosApi } from '../services/api';
import { ITodoList, ITodoTask, ITodoMember } from '../types';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../context/i18nContext';
import { Modal } from '../base/Modal';
import { TaskForm } from './TaskForm';
import TaskComponent from './TaskComponent';
import { Loader2, Plus, CheckCircle2, Clock, ArrowLeft, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Utility functions
function getMonthsInRange(start: Date, end: Date) {
  const months: Array<{ name: string; weeks: number }> = [];
  const current = new Date(start);

  while (current <= end) {
    const monthStart = new Date(current.getFullYear(), current.getMonth(), 1);
    const monthEnd = new Date(current.getFullYear(), current.getMonth() + 1, 0);
    const startWeek = Math.floor((monthStart.getTime() - start.getTime()) / (7 * 24 * 60 * 60 * 1000));
    const endWeek = Math.floor((monthEnd.getTime() - start.getTime()) / (7 * 24 * 60 * 60 * 1000));
    const weeks = Math.max(1, endWeek - startWeek + 1);

    months.push({
      name: monthStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      weeks: Math.min(weeks, 4) // Cap at 4 weeks per month for display
    });

    current.setMonth(current.getMonth() + 1);
  }

  return months;
}

/*Legend*/
interface LegendProps {
  teamMembers: ITodoMember[];
}

export function Legend({ teamMembers }: LegendProps) {
  const { t } = useTranslation();
  return (
    <div className="bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 px-6 py-4">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">{t('gantt.teamMembers')}</h3>
      <div className="flex flex-wrap gap-4">
        {teamMembers.map((member) => (
          <div key={member.userId} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full shadow-sm"
              style={{ backgroundColor: member.color || '#3b82f6' }}
            />
            <span className="text-sm text-slate-600 dark:text-slate-400">{member.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/*Gantt Timeline*/
interface GanttTimelineProps {
  startDate: Date;
  endDate: Date;
}

export function GanttTimeline({ startDate, endDate }: GanttTimelineProps) {
  const months = getMonthsInRange(startDate, endDate);

  return (
    <div className="flex-1 border-l border-slate-200 dark:border-slate-700">
      <div className="flex">
        {months.map((month, idx) => (
          <div
            key={idx}
            className="flex-shrink-0 border-r border-slate-200 dark:border-slate-700"
            style={{ width: `${month.weeks * 64}px` }}
          >
            <div className="h-12 flex items-center justify-center border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {month.name}
              </span>
            </div>
            <div className="flex h-10 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
              {Array.from({ length: month.weeks }).map((_, weekIdx) => (
                <div
                  key={weekIdx}
                  className="flex-1 flex items-center justify-center border-r border-slate-100 dark:border-slate-700/50 text-xs text-slate-500 dark:text-slate-400"
                  style={{ width: '64px' }}
                >
                  W{weekIdx + 1}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/*Task Bar*/
interface TaskBarProps {
  task: ITodoTask;
  lists: ITodoList[]; // Need lists to get color
  startWeek: number;
  duration: number;
  onClick?: () => void;
}

export function TaskBar({ task, lists, startWeek, duration, onClick }: TaskBarProps) {
  const { t } = useTranslation();
  // Find the list for this task to get its color
  const list = lists.find(l => (l._id || l.id) === task.listId?._id);
  const color = list?.color || '#3b82f6';

  // Calculate progress from API fields
  const progress = task.completed ? 100 : (task.subtasks?.length > 0
    ? Math.round((task.subtasks.filter(st => st.completed).length / task.subtasks.length) * 100)
    : 0);

  // Get dates from API fields
  const endDate = task.dueDate ? new Date(task.dueDate) : (task.createdAt ? new Date(task.createdAt) : new Date());
  const startDate = task.startDate ? new Date(task.startDate) : new Date(endDate);
  if (!task.startDate) {
    startDate.setDate(startDate.getDate() - 7); // Default 7-day duration if no start date
  }

  // Get assignee name
  const assigneeName = typeof task.assignee === 'object' && task.assignee !== null
    ? task.assignee.name
    : null;

  return (
    <div
      onClick={onClick}
      className="absolute h-8 rounded-lg transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer group"
      style={{
        left: `${startWeek * 64 + 8}px`,
        width: `${duration * 64 - 16}px`,
        backgroundColor: color,
        top: '8px',
      }}
    >
      <div className="relative h-full flex items-center px-3">
        <div
          className="absolute inset-0 rounded-lg opacity-20"
          style={{
            background: `linear-gradient(90deg, transparent ${progress}%, rgba(0,0,0,0.3) ${progress}%)`,
          }}
        />
        <span className="relative text-sm font-medium text-white truncate z-10">
          {task.name}
        </span>
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-lg shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
          <div className="text-xs font-semibold text-slate-900 dark:text-white">{task.name}</div>
          <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
            {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300">{t('gantt.progress')} {progress}%</div>
          {assigneeName && (
            <div className="text-xs text-slate-600 dark:text-slate-300">{t('gantt.assignee')} {assigneeName}</div>
          )}
        </div>
      </div>
    </div>
  );
}


/*Gantt Row*/
interface GanttRowProps {
  listName: string;
  tasks: ITodoTask[];
  lists: ITodoList[];
  timelineStart: Date;
  totalWeeks: number;
  onTaskClick?: (task: ITodoTask, list: ITodoList) => void;
}

// Utility function - calculates position from ITodoTask API fields
function getTaskPosition(task: ITodoTask, timelineStart: Date) {
  // Use dueDate for end, or calculate from createdAt if no dueDate
  const endDate = task.dueDate ? new Date(task.dueDate) : (task.createdAt ? new Date(task.createdAt) : new Date());
  const startDate = task.startDate ? new Date(task.startDate) : new Date(endDate);
  if (!task.startDate) {
    startDate.setDate(startDate.getDate() - 7); // Default 7-day duration if no start date
  }

  const startWeek = Math.floor((startDate.getTime() - timelineStart.getTime()) / (7 * 24 * 60 * 60 * 1000));
  const duration = Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / (7 * 24 * 60 * 60 * 1000)));
  return { startWeek: Math.max(0, startWeek), duration };
}

export function GanttRow({ listName, tasks, lists, timelineStart, totalWeeks, onTaskClick }: GanttRowProps) {
  const sortedTasks = [...tasks].sort((a, b) => a.order - b.order);
  // Get assignee from first task (using API field structure)
  const firstTaskAssignee = tasks[0]?.assignee;
  const assignee = typeof firstTaskAssignee === 'object' && firstTaskAssignee !== null
    ? firstTaskAssignee
    : null;

  return (
    <div className="flex border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
      <div className="w-64 flex-shrink-0 p-4 border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <div className="font-semibold text-slate-800 dark:text-slate-200 mb-2">{listName}</div>
        <div className="space-y-1">
          {sortedTasks.map((task) => (
            <div key={task._id || task.id} className="text-sm text-slate-600 dark:text-slate-400">
              {task.name}
            </div>
          ))}
        </div>
      </div>
      <div className="flex-1 border-l border-slate-200 dark:border-slate-700 relative bg-white dark:bg-slate-900" style={{ height: `${sortedTasks.length * 44 + 16}px` }}>
        {assignee && assignee.name && (
          <div className="absolute -top-6 left-4 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 shadow-sm">
            {assignee.name}
          </div>
        )}
        <div className="flex h-full">
          {Array.from({ length: totalWeeks }).map((_, idx) => (
            <div
              key={idx}
              className="border-r border-slate-100 dark:border-slate-700/30"
              style={{ width: '64px' }}
            />
          ))}
        </div>
        {sortedTasks.map((task, idx) => {
          const { startWeek, duration } = getTaskPosition(task, timelineStart);

          // Find the list corresponding to this task (handles populated listId or plain id)
          const taskListId =
            (task as any).listId && typeof (task as any).listId === 'object'
              ? (task as any).listId._id || (task as any).listId.id
              : (task as any).listId;
          const listForTask = lists.find(
            (l) => String(l._id || (l as any).id) === String(taskListId)
          );

          return (
            <div
              key={task._id || task.id}
              className="absolute"
              style={{ top: `${idx * 44}px`, left: 0, right: 0, height: '44px' }}
            >
              <TaskBar
                task={task}
                lists={lists}
                startWeek={startWeek}
                duration={duration}
                onClick={() => onTaskClick && listForTask && onTaskClick(task, listForTask)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
/*Main*/
export function GanttChart() {
  const [tasks, setTasks] = useState<ITodoTask[]>([]);
  const [lists, setLists] = useState<ITodoList[]>([]);
  const [teamMembers, setTeamMembers] = useState<ITodoMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<{ task: ITodoTask; listId: string; list: ITodoList } | null>(null);
  const { currentChatbot } = useAppContext();
  const { user } = useAuth();
  const { t } = useTranslation();

  const [newListName, setNewListName] = useState('');
  const [creatingList, setCreatingList] = useState(false);

  const navigate = useNavigate();
  // Available tags for tasks
  const [availableTags] = useState([
    { id: 1, name: 'Urgent', color: '#ef4444' },
    { id: 2, name: 'Important', color: '#f59e0b' },
    { id: 3, name: 'Low Priority', color: '#10b981' },
    { id: 4, name: 'Bug', color: '#dc2626' },
    { id: 5, name: 'Feature', color: '#3b82f6' },
    { id: 6, name: 'Documentation', color: '#8b5cf6' },
    { id: 7, name: 'Design', color: '#ec4899' },
    { id: 8, name: 'Backend', color: '#14b8a6' },
    { id: 9, name: 'Frontend', color: '#f97316' },
    { id: 10, name: 'Review', color: '#06b6d4' }
  ]);

  const loadData = useCallback(async () => {
    if (!currentChatbot?._id) {
      setLists([]);
      setTasks([]);
      setTeamMembers([]);
      setLoading(false);
      return;
    }

    try {
      // Get lists and tasks from API - using API types directly
      const [apiLists, apiTasks] = await Promise.all([
        todosApi.getLists({ botId: currentChatbot._id }),
        todosApi.getTasks({ botId: currentChatbot._id }),
      ]);

      // Extract team members from lists' members (using ITodoMember)
      const memberMap = new Map<string, ITodoMember>();
      apiLists.forEach((list: ITodoList) => {
        if (list.members && Array.isArray(list.members)) {
          list.members.forEach((member: ITodoMember) => {
            const memberId = member.userId;
            if (!memberMap.has(memberId)) {
              memberMap.set(memberId, member);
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

      // Scope tasks to current chatbot if botId present on task
      const filteredTasks = (Array.isArray(apiTasks) ? apiTasks : []).filter((task: ITodoTask) => {
        const rawBotId = (task as any).botId;
        const taskBotId =
          rawBotId && typeof rawBotId === 'object'
            ? (rawBotId as any)._id || (rawBotId as any).id
            : rawBotId;

        if (!taskBotId || !currentChatbot._id) return true;
        return String(taskBotId) === String(currentChatbot._id);
      });

      setLists(apiLists);
      setTasks(filteredTasks);
      setTeamMembers(Array.from(memberMap.values()));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }, [currentChatbot?._id, currentChatbot?.users]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handler functions for TaskComponent - MUST be before early return
  const updateTask = useCallback(async (listId: string, taskId: string, updates: any) => {
    try {
      await todosApi.updateTask(taskId, updates);
      // Reload data to reflect changes
      loadData();
    } catch (err: any) {
      console.error('Error updating task:', err);
    }
  }, [loadData]);

  const deleteTask = async (listId: string, taskId: string) => {
    try {
      await todosApi.deleteTask(taskId);
      setSelectedTask(null);
      loadData();
    } catch (err: any) {
      console.error('Error deleting task:', err);
    }
  };

  const toggleSubtask = async (listId: string, taskId: string, subtaskId: number) => {
    const task = tasks.find(t => (t._id || t.id) === taskId);
    if (!task || !task.subtasks) return;

    const updatedSubtasks = task.subtasks.map((st: any) =>
      (st.id || st._id) === subtaskId ? { ...st, completed: !st.completed } : st
    );

    try {
      await todosApi.updateTask(taskId, { subtasks: updatedSubtasks });
      loadData();
    } catch (err: any) {
      console.error('Error toggling subtask:', err);
    }
  };

  const deleteSubtask = useCallback(async (listId: string, taskId: string, subtaskId: number) => {
    const task = tasks.find(t => (t._id || t.id) === taskId);
    if (!task || !task.subtasks) return;

    const updatedSubtasks = task.subtasks.filter((st: any) => (st.id || st._id) !== subtaskId);

    try {
      await todosApi.updateTask(taskId, { subtasks: updatedSubtasks });
      loadData();
    } catch (err: any) {
      console.error('Error deleting subtask:', err);
    }
  }, [tasks, loadData]);

  const addSubtask = async (listId: string, taskId: string, subtaskText: string) => {
    if (!subtaskText.trim()) return;

    const task = tasks.find(t => (t._id || t.id) === taskId);
    if (!task) return;

    const newSubtasks = [...(task.subtasks || []), {
      text: subtaskText.trim(),
      completed: false
    }];

    try {
      await todosApi.updateTask(taskId, { subtasks: newSubtasks });
      loadData();
    } catch (err: any) {
      console.error('Error adding subtask:', err);
    }
  };

  const addMultipleSubtasks = useCallback(async (listId: string, taskId: string, text: string) => {
    const subtaskTexts = text
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    if (subtaskTexts.length === 0) return;

    const task = tasks.find(t => (t._id || t.id) === taskId);
    if (!task) return;

    const newSubtasks = [
      ...(task.subtasks || []),
      ...subtaskTexts.map(text => ({ text, completed: false }))
    ];

    try {
      await todosApi.updateTask(taskId, { subtasks: newSubtasks });
      loadData();
    } catch (err: any) {
      console.error('Error adding multiple subtasks:', err);
    }
  }, [tasks, loadData]);

  const toggleTaskTag = useCallback(async (listId: string, taskId: string, tagId: number) => {
    const task = tasks.find(t => (t._id || t.id) === taskId);
    if (!task) return;

    const tagInfo = availableTags.find(t => t.id === tagId);
    if (!tagInfo) return;

    const currentTags = task.tags || [];
    const tagExists = currentTags.some((tag: any) => {
      if (typeof tag === 'number') return tag === tagId;
      return tag.tagId === tagId;
    });

    const updatedTags = tagExists
      ? currentTags.filter((tag: any) => {
        if (typeof tag === 'number') return tag !== tagId;
        return tag.tagId !== tagId;
      })
      : [...currentTags, { tagId: tagInfo.id, name: tagInfo.name, color: tagInfo.color }];

    try {
      await todosApi.updateTask(taskId, { tags: updatedTags });
      loadData();
    } catch (err: any) {
      console.error('Error toggling task tag:', err);
    }
  }, [tasks, availableTags, loadData]);

  // Helper functions
  const getAssigneeName = (assignee: any) => {
    if (!assignee) return null;
    const assigneeId = typeof assignee === 'object' ? assignee.userId : assignee;
    const member = teamMembers.find(m => m.userId === assigneeId);
    if (!member) return null;
    return {
      id: member.userId,
      name: member.name,
      email: member.email,
      avatar: member.avatar || '',
      color: member.color || '#3b82f6'
    };
  };

  const getTagById = (tagId: number) => {
    return availableTags.find(t => t.id === tagId);
  };

  // Convert ITodoMember to TaskComponent format
  const teamMembersFormatted = teamMembers.map(member => ({
    id: member.userId,
    name: member.name,
    email: member.email,
    avatar: member.avatar || '',
    color: member.color || '#3b82f6'
  }));

  // Early returns after all hooks (but before computed values that use data)
  if (!currentChatbot?._id) {
    return (
      <div className="flex items-center justify-center h-screen bg-white dark:bg-slate-900">
        <div className="text-center space-y-2">
          <p className="text-slate-600 dark:text-slate-300 text-sm">
            {t('gantt.selectAgent')}
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-white dark:bg-slate-900">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  // Computed values (only calculated when not loading)
  // Start from current date (beginning of current month)
  const now = new Date();
  const timelineStart = new Date(now.getFullYear(), now.getMonth(), 0);
  // End at the end of next month
  const timelineEnd = new Date(now.getFullYear(), now.getMonth() + 4, 0);
  const months = getMonthsInRange(timelineStart, timelineEnd);
  const totalWeeks = months.reduce((sum, month) => sum + month.weeks, 0);

  // Group tasks by listId (handle both populated object and plain id)
  const listGroups = lists.map((list) => {
    const listId = list._id || (list as any).id;
    return {
      list,
      tasks: tasks.filter((task) => {
        const taskListId =
          (task as any).listId && typeof (task as any).listId === 'object'
            ? (task as any).listId._id || (task as any).listId.id
            : (task as any).listId;
        return String(taskListId) === String(listId);
      }),
    };
  });

  // Calculate stats using API fields
  const completedTasks = tasks.filter((t) => t.completed).length;
  const inProgressTasks = tasks.filter((t) => !t.completed && (t.subtasks?.length > 0 ? t.subtasks.some(st => !st.completed) : true)).length;
  const avgProgress = tasks.length > 0
    ? Math.round(tasks.reduce((sum, t) => {
      if (t.completed) return sum + 100;
      if (t.subtasks?.length > 0) {
        const completedSubtasks = t.subtasks.filter(st => st.completed).length;
        return sum + Math.round((completedSubtasks / t.subtasks.length) * 100);
      }
      return sum;
    }, 0) / tasks.length)
    : 0;

  const handleTaskSuccess = () => {
    setShowTaskModal(false);
    loadData();
  };

  const handleCreateList = async () => {
    if (!newListName.trim() || !user || !currentChatbot?._id) return;

    try {
      setCreatingList(true);
      const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444'];
      const newList = await todosApi.createList({
        name: newListName.trim(),
        color: colors[lists.length % colors.length],
        privacy: 'private',
        owner: user._id || user.id,
        order: lists.length,
        botId: currentChatbot._id,
      });

      setNewListName('');
      await loadData();
    } catch (error) {
      console.error('Error creating list from GanttChart:', error);
    } finally {
      setCreatingList(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-900">
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-6 py-5 shadow-sm">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{t('gantt.title')}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t('gantt.subtitle')}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              {/*Back button*/}
              <button
                onClick={() => navigate('/home')}
                className="flex items-center gap-2"
              >
                <Menu className="w-5 h-5" />
              </button>
              {/* <input
                type="text"
                placeholder="New list name..."
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    void handleCreateList();
                  }
                }}
                className="px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={() => void handleCreateList()}
                disabled={creatingList || !newListName.trim()}
                className="flex items-center gap-1 px-3 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg text-sm hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
                New List
              </button> */}
            </div>
            <button
              onClick={() => setShowTaskModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-md hover:shadow-lg"
            >
              <Plus className="w-5 h-5" />
              {t('gantt.addTask')}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm mb-1">
              <Clock className="w-4 h-4" />
              {t('gantt.totalTasks')}
            </div>
            <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">{tasks.length}</div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm mb-1">
              <CheckCircle2 className="w-4 h-4" />
              {t('gantt.completed')}
            </div>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">{completedTasks}</div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 text-sm mb-1">
              <Clock className="w-4 h-4" />
              {t('gantt.inProgress')}
            </div>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{inProgressTasks}</div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="text-slate-500 dark:text-slate-400 text-sm mb-1">{t('gantt.avgProgress')}</div>
            <div className="flex items-baseline gap-2">
              <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">{avgProgress}%</div>
              <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-blue-400 transition-all duration-500"
                  style={{ width: `${avgProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-auto bg-white dark:bg-slate-900">
        <div className="min-w-max">
          <div className="flex sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="w-64 flex-shrink-0 p-4 border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
              <div className="font-bold text-slate-700 dark:text-slate-100 text-lg">{t('gantt.taskList')}</div>
            </div>
            <GanttTimeline startDate={timelineStart} endDate={timelineEnd} />
          </div>

          <div className="relative">
            {listGroups.map(({ list, tasks }) =>
              tasks.length > 0 ? (
                <GanttRow
                  key={list._id || list.id}
                  listName={list.name}
                  tasks={tasks}
                  lists={lists}
                  timelineStart={timelineStart}
                  totalWeeks={totalWeeks}
                  onTaskClick={(task, list) => setSelectedTask({ task, listId: list._id || list.id || '', list })}
                />
              ) : null
            )}
          </div>
        </div>
      </div>

      <Legend teamMembers={teamMembers} />

      <Modal
        isOpen={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        title={t('gantt.addNewTask')}
      >
        <TaskForm
          onSuccess={handleTaskSuccess}
          onCancel={() => setShowTaskModal(false)}
        />
      </Modal>

      {selectedTask && (
        <TaskComponent
          task={selectedTask.task}
          listId={selectedTask.listId}
          availableTags={availableTags}
          teamMembers={teamMembersFormatted}
          onUpdateTask={updateTask}
          onDeleteTask={deleteTask}
          onToggleSubtask={toggleSubtask}
          onDeleteSubtask={deleteSubtask}
          onAddSubtask={addSubtask}
          onAddMultipleSubtasks={addMultipleSubtasks}
          onToggleTaskTag={toggleTaskTag}
          getAssigneeName={getAssigneeName}
          getTagById={getTagById}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </div>
  );
}
