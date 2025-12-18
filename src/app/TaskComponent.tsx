import { useState } from 'react';
import { X, Check, Circle, Plus, ChevronDown } from 'lucide-react';
import { useTranslation } from '../context/i18nContext';

interface TaskComponentProps {
  task: any;
  listId: string;
  onClose: () => void;
  onUpdateTask: (listId: string, taskId: string, updates: any) => void;
  onToggleSubtask: (listId: string, taskId: string, subtaskId: number) => void;
  onDeleteSubtask: (listId: string, taskId: string, subtaskId: number) => void;
  onAddSubtask: (listId: string, taskId: string, subtaskText: string) => void;
  onAddMultipleSubtasks: (listId: string, taskId: string, text: string) => void;
  onToggleTaskTag: (listId: string, taskId: string, tagId: number) => void;
  onDeleteTask: (listId: string, taskId: string) => void;
  getAssigneeName: (assignee: any) => { id: string; name: string; email: string; avatar: string; color: string } | null | undefined;
  getTagById: (tagId: number) => { id: number; name: string; color: string } | undefined;
  teamMembers: Array<{ id: string; name: string; email: string; avatar: string; color: string }>;
  availableTags: Array<{ id: number; name: string; color: string }>;
}

export default function TaskComponent({
  task,
  listId,
  onClose,
  onUpdateTask,
  onToggleSubtask,
  onDeleteSubtask,
  onAddSubtask,
  onAddMultipleSubtasks,
  onToggleTaskTag,
  onDeleteTask,
  getAssigneeName,
  getTagById,
  teamMembers,
  availableTags,
}: TaskComponentProps) {
  const { t } = useTranslation();
  const [showAssigneeDropdown, setShowAssigneeDropdown] = useState<string | null>(null);
  const [showTagsDropdown, setShowTagsDropdown] = useState<string | null>(null);
  const [newSubtaskText, setNewSubtaskText] = useState('');

  const taskId = task._id || task.id;

  // Format date to work with <input type="datetime-local">
  const formatDateTimeLocal = (value?: string | Date) => {
    if (!value) return '';
    const date = new Date(value);
    const pad = (n: number) => n.toString().padStart(2, '0');
    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const handleDeleteTask = () => {
    const taskTitle = task.name || 'this task';
    const confirmed = window.confirm(`Are you sure you want to delete "${taskTitle}"? This action cannot be undone.`);
    
    if (confirmed) {
      onDeleteTask(listId, taskId);
      onClose();
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-20 dark:bg-opacity-40 z-40"
        onClick={onClose}
      />
      
      {/* Sheet */}
      <div className="fixed top-0 right-0 h-full w-[480px] bg-white dark:bg-slate-900 shadow-2xl z-50 transform transition-transform duration-300 ease-out overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{t('taskComponent.title')}</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X size={20} className="text-slate-600 dark:text-slate-400" />
            </button>
          </div>

          {/* Task Content */}
          <div className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t('taskComponent.taskTitle')}</label>
              <input
                type="text"
                defaultValue={task.name}
                onBlur={(e) => {
                  onUpdateTask(listId, taskId, { name: e.target.value });
                }}
                className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-slate-100"
                placeholder={t('taskComponent.taskTitlePlaceholder')}
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t('taskComponent.description')}</label>
              <textarea
                defaultValue={task.description || ''}
                onBlur={(e) => {
                  onUpdateTask(listId, taskId, { description: e.target.value });
                }}
                placeholder={t('taskComponent.descriptionPlaceholder')}
                rows={4}
                className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none text-slate-900 dark:text-slate-100"
              />
            </div>

            {/* Subtasks */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t('taskComponent.subtasks')}</label>
              <div className="space-y-2 mb-3">
                {task.subtasks?.map((subtask: any) => (
                  <div key={subtask.id || subtask._id} className="flex items-center gap-2 group/subtask">
                    <button
                      onClick={() => {
                        onToggleSubtask(listId, taskId, subtask.id || subtask._id);
                      }}
                      className="flex-shrink-0"
                    >
                      {subtask.completed ? (
                        <div className="w-5 h-5 rounded flex items-center justify-center bg-blue-600 text-white">
                          <Check size={12} />
                        </div>
                      ) : (
                        <Circle size={20} className="text-slate-300 dark:text-slate-600" />
                      )}
                    </button>
                    <span className={`flex-1 text-sm ${subtask.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-700 dark:text-slate-300'}`}>
                      {subtask.text}
                    </span>
                    <button
                      onClick={() => {
                        onDeleteSubtask(listId, taskId, subtask.id || subtask._id);
                      }}
                      className="opacity-0 group-hover/subtask:opacity-100 p-1 text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder={t('taskComponent.addSubtask')}
                  value={newSubtaskText}
                  onChange={(e) => setNewSubtaskText(e.target.value)}
                  onPaste={(e) => {
                    e.preventDefault();
                    const pastedText = e.clipboardData.getData('text');
                    
                    if (pastedText.includes(',')) {
                      onAddMultipleSubtasks(listId, taskId, pastedText);
                      setNewSubtaskText('');
                    } else {
                      setNewSubtaskText(pastedText);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      if (newSubtaskText.includes(',')) {
                        onAddMultipleSubtasks(listId, taskId, newSubtaskText);
                      } else {
                        onAddSubtask(listId, taskId, newSubtaskText);
                      }
                      setNewSubtaskText('');
                    }
                  }}
                  className="flex-1 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-slate-100"
                />
                <button
                  onClick={() => {
                    if (newSubtaskText.includes(',')) {
                      onAddMultipleSubtasks(listId, taskId, newSubtaskText);
                    } else {
                      onAddSubtask(listId, taskId, newSubtaskText);
                    }
                    setNewSubtaskText('');
                  }}
                  className="px-3 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 rounded-lg transition-colors text-slate-700 dark:text-slate-200"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Start Date and Due Date */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t('taskComponent.startDate')}</label>
                <input
                  type="datetime-local"
                  defaultValue={formatDateTimeLocal(task.startDate)}
                  onChange={(e) => {
                    onUpdateTask(listId, taskId, { startDate: e.target.value });
                  }}
                  className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Due Date</label>
                <input
                  type="datetime-local"
                  defaultValue={formatDateTimeLocal(task.dueDate)}
                  onChange={(e) => {
                    onUpdateTask(listId, taskId, { dueDate: e.target.value });
                  }}
                  className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            {/* Assignee */}
            <div className="relative">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t('taskComponent.assignee')}</label>
                <button
                  onClick={() => setShowAssigneeDropdown(showAssigneeDropdown === taskId ? null : taskId)}
                  className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm flex items-center gap-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  {getAssigneeName(task.assignee) ? (
                    <>
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium"
                        style={{ backgroundColor: getAssigneeName(task.assignee)?.color }}
                      >
                        {getAssigneeName(task.assignee)?.avatar}
                      </div>
                      <span className="flex-1 text-left text-slate-900 dark:text-slate-100">{getAssigneeName(task.assignee)?.name}</span>
                    </>
                  ) : (
                    <span className="flex-1 text-left text-slate-400 dark:text-slate-500">{t('taskComponent.selectAssignee')}</span>
                  )}
                  <ChevronDown size={16} className="text-slate-400 dark:text-slate-500" />
                </button>

                {showAssigneeDropdown === taskId && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 z-50 max-h-48 overflow-y-auto">
                    <button
                      onClick={() => {
                        onUpdateTask(listId, taskId, { assignee: null });
                        setShowAssigneeDropdown(null);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-700 text-sm text-slate-500 dark:text-slate-400"
                    >
                      {t('common.unassigned')}
                    </button>
                    {teamMembers.map(member => (
                      <button
                        key={member.id}
                        onClick={() => {
                          onUpdateTask(listId, taskId, { assignee: { userId: member.id, name: member.name } });
                          setShowAssigneeDropdown(null);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2"
                      >
                        <div
                          className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium"
                          style={{ backgroundColor: member.color }}
                        >
                          {member.avatar}
                        </div>
                        <span className="text-sm text-slate-700 dark:text-slate-300">{member.name}</span>
                      </button>
                    ))}
                  </div>
                )}
            </div>

            {/* Tags */}
            <div className="relative">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t('taskComponent.tags')}</label>
              <button
                onClick={() => setShowTagsDropdown(showTagsDropdown === taskId ? null : taskId)}
                className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm flex items-center gap-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 min-h-[44px]"
              >
                <div className="flex-1 flex flex-wrap gap-1">
                  {task.tags?.length > 0 ? (
                    task.tags.map((tag: any, index: number) => {
                      // Handle both object format { tagId, name, color } and number format (tagId)
                      const tagId = typeof tag === 'number' ? tag : (tag.tagId || tag.id);
                      const tagInfo = typeof tag === 'object' && tag.name 
                        ? tag 
                        : getTagById(tagId);
                      return tagInfo ? (
                        <span
                          key={tagId || index}
                          className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-white"
                          style={{ backgroundColor: tagInfo.color }}
                        >
                          {tagInfo.name}
                        </span>
                      ) : null;
                    })
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500">{t('taskComponent.addTags')}</span>
                  )}
                </div>
                <ChevronDown size={16} className="text-slate-400 dark:text-slate-500 flex-shrink-0" />
              </button>

              {showTagsDropdown === taskId && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 z-50 max-h-64 overflow-y-auto">
                  <div className="p-2">
                    {availableTags.map(tag => (
                      <label
                        key={tag.id}
                        className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={task.tags?.some((t: any) => {
                            const tagId = typeof t === 'number' ? t : (t.tagId || t.id);
                            return tagId === tag.id;
                          })}
                          onChange={() => {
                            onToggleTaskTag(listId, taskId, tag.id);
                          }}
                          className="rounded text-blue-600"
                        />
                        <span
                          className="inline-flex items-center px-2 py-1 rounded text-xs font-medium text-white"
                          style={{ backgroundColor: tag.color }}
                        >
                          {tag.name}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-700">
              <button
                onClick={handleDeleteTask}
                className="px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors text-sm font-medium"
              >
                {t('taskComponent.deleteTask')}
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                {t('common.done')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
