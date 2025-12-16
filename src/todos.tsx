import React, { useState } from 'react';
import { Plus, Trash2, Check, Circle, ChevronDown, ChevronRight, Edit2, Calendar, User, X, Lock, Globe, Users } from 'lucide-react';

export default function TaskManager() {
  const [teamMembers, setTeamMembers] = useState([
    { id: 1, name: 'John Doe', email: 'john@example.com', avatar: 'JD', color: '#3b82f6' },
    { id: 2, name: 'Sarah Smith', email: 'sarah@example.com', avatar: 'SS', color: '#8b5cf6' },
    { id: 3, name: 'Mike Johnson', email: 'mike@example.com', avatar: 'MJ', color: '#ec4899' },
    { id: 4, name: 'Emily Brown', email: 'emily@example.com', avatar: 'EB', color: '#10b981' },
    { id: 5, name: 'David Lee', email: 'david@example.com', avatar: 'DL', color: '#f59e0b' }
  ]);
  
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberName, setNewMemberName] = useState('');
  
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
  
  const [showTagsDropdown, setShowTagsDropdown] = useState(null);

  const [lists, setLists] = useState([
    {
      id: 1,
      name: 'Personal',
      color: '#3b82f6',
      collapsed: false,
      privacy: 'private',
      sharedWith: [],
      tasks: [
        { id: 1, text: 'Buy groceries', completed: false, listId: 1, assignee: 1, dueDate: '2024-12-15', tags: [1, 2] },
        { id: 2, text: 'Call dentist', completed: true, listId: 1, assignee: 2, dueDate: '2024-12-10', tags: [] }
      ]
    },
    {
      id: 2,
      name: 'Work',
      color: '#8b5cf6',
      collapsed: false,
      privacy: 'shared',
      sharedWith: [1, 2, 3],
      tasks: [
        { id: 3, text: 'Finish project proposal', completed: false, listId: 2, assignee: 3, dueDate: '2024-12-20', tags: [4, 8] },
        { id: 4, text: 'Team meeting at 2pm', completed: false, listId: 2, assignee: null, dueDate: '', tags: [9] }
      ]
    }
  ]);
  
  const [newListName, setNewListName] = useState('');
  const [showNewList, setShowNewList] = useState(false);
  const [editingList, setEditingList] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [showAssigneeDropdown, setShowAssigneeDropdown] = useState(null);
  const [showPrivacyMenu, setShowPrivacyMenu] = useState(null);
  const [showShareMenu, setShowShareMenu] = useState(null);
  const [newTaskText, setNewTaskText] = useState({});

  const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444'];

  const addList = () => {
    if (newListName.trim()) {
      const newList = {
        id: Date.now(),
        name: newListName,
        color: colors[lists.length % colors.length],
        collapsed: false,
        privacy: 'private',
        sharedWith: [],
        tasks: []
      };
      setLists([...lists, newList]);
      setNewListName('');
      setShowNewList(false);
    }
  };

  const deleteList = (listId) => {
    setLists(lists.filter(list => list.id !== listId));
  };

  const toggleListCollapse = (listId) => {
    setLists(lists.map(list => 
      list.id === listId ? { ...list, collapsed: !list.collapsed } : list
    ));
  };

  const updateListPrivacy = (listId, privacy) => {
    setLists(lists.map(list => 
      list.id === listId ? { ...list, privacy, sharedWith: privacy === 'private' ? [] : list.sharedWith } : list
    ));
    setShowPrivacyMenu(null);
  };

  const toggleShareWithMember = (listId, memberId) => {
    setLists(lists.map(list => {
      if (list.id === listId) {
        const sharedWith = list.sharedWith.includes(memberId)
          ? list.sharedWith.filter(id => id !== memberId)
          : [...list.sharedWith, memberId];
        return { ...list, sharedWith };
      }
      return list;
    }));
  };

  const addTask = (listId) => {
    const text = newTaskText[listId];
    if (text && text.trim()) {
      setLists(lists.map(list => {
        if (list.id === listId) {
          return {
            ...list,
            tasks: [...list.tasks, { 
              id: Date.now(), 
              text: text.trim(), 
              completed: false, 
              listId,
              assignee: null,
              dueDate: '',
              tags: []
            }]
          };
        }
        return list;
      }));
      setNewTaskText({ ...newTaskText, [listId]: '' });
    }
  };

  const toggleTask = (listId, taskId) => {
    setLists(lists.map(list => {
      if (list.id === listId) {
        return {
          ...list,
          tasks: list.tasks.map(task =>
            task.id === taskId ? { ...task, completed: !task.completed } : task
          )
        };
      }
      return list;
    }));
  };

  const deleteTask = (listId, taskId) => {
    setLists(lists.map(list => {
      if (list.id === listId) {
        return {
          ...list,
          tasks: list.tasks.filter(task => task.id !== taskId)
        };
      }
      return list;
    }));
  };

  const updateTask = (listId, taskId, updates) => {
    setLists(lists.map(list => {
      if (list.id === listId) {
        return {
          ...list,
          tasks: list.tasks.map(task =>
            task.id === taskId ? { ...task, ...updates } : task
          )
        };
      }
      return list;
    }));
  };

  const updateListName = (listId, newName) => {
    if (newName.trim()) {
      setLists(lists.map(list =>
        list.id === listId ? { ...list, name: newName } : list
      ));
    }
    setEditingList(null);
  };

  const getTaskStats = (tasks) => {
    const completed = tasks.filter(t => t.completed).length;
    const total = tasks.length;
    return { completed, total };
  };

  const isOverdue = (dueDate) => {
    if (!dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    return due < today;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    date.setHours(0, 0, 0, 0);
    
    if (date.getTime() === today.getTime()) return 'Today';
    if (date.getTime() === tomorrow.getTime()) return 'Tomorrow';
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getAssigneeName = (assigneeId) => {
    if (!assigneeId) return null;
    const member = teamMembers.find(m => m.id === assigneeId);
    return member;
  };

  const addMember = () => {
    if (newMemberEmail.trim() && newMemberName.trim()) {
      const initials = newMemberName
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
      
      const newMember = {
        id: Date.now(),
        name: newMemberName.trim(),
        email: newMemberEmail.trim(),
        avatar: initials,
        color: colors[teamMembers.length % colors.length]
      };
      
      setTeamMembers([...teamMembers, newMember]);
      setNewMemberEmail('');
      setNewMemberName('');
    }
  };

  const removeMember = (memberId) => {
    setTeamMembers(teamMembers.filter(m => m.id !== memberId));
    setLists(lists.map(list => ({
      ...list,
      sharedWith: list.sharedWith.filter(id => id !== memberId),
      tasks: list.tasks.map(task => ({
        ...task,
        assignee: task.assignee === memberId ? null : task.assignee
      }))
    })));
  };

  const toggleTaskTag = (listId, taskId, tagId) => {
    setLists(lists.map(list => {
      if (list.id === listId) {
        return {
          ...list,
          tasks: list.tasks.map(task => {
            if (task.id === taskId) {
              const tags = task.tags.includes(tagId)
                ? task.tags.filter(id => id !== tagId)
                : [...task.tags, tagId];
              return { ...task, tags };
            }
            return task;
          })
        };
      }
      return list;
    }));
  };

  const getTagById = (tagId) => {
    return availableTags.find(t => t.id === tagId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold text-slate-800 mb-2">Tasks</h1>
            <p className="text-slate-600">Organize your work and life</p>
          </div>
          
          <button
            onClick={() => setShowMembersModal(true)}
            className="flex items-center gap-2 px-3 py-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <Users size={20} className="text-slate-600" />
            <span className="px-2 py-0.5 bg-slate-200 text-slate-700 rounded-full text-sm font-medium">{teamMembers.length}</span>
          </button>
        </div>

        {showMembersModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col">
              <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">Team Members</h2>
                  <p className="text-sm text-slate-600 mt-1">Manage who can access your tasks</p>
                </div>
                <button
                  onClick={() => setShowMembersModal(false)}
                  className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <X size={20} className="text-slate-600" />
                </button>
              </div>

              <div className="p-6 border-b border-slate-200 bg-slate-50">
                <h3 className="text-sm font-semibold text-slate-700 mb-3">Add New Member</h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Name"
                    value={newMemberName}
                    onChange={(e) => setNewMemberName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newMemberEmail && newMemberName) addMember();
                    }}
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="email"
                    placeholder="Email address"
                    value={newMemberEmail}
                    onChange={(e) => setNewMemberEmail(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newMemberEmail && newMemberName) addMember();
                    }}
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    onClick={addMember}
                    disabled={!newMemberEmail.trim() || !newMemberName.trim()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <h3 className="text-sm font-semibold text-slate-700 mb-3">Current Members ({teamMembers.length})</h3>
                <div className="space-y-2">
                  {teamMembers.map(member => (
                    <div
                      key={member.id}
                      className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <div 
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white font-medium"
                        style={{ backgroundColor: member.color }}
                      >
                        {member.avatar}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-slate-800">{member.name}</div>
                        <div className="text-sm text-slate-500 truncate">{member.email}</div>
                      </div>
                      <button
                        onClick={() => removeMember(member.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 border-t border-slate-200 bg-slate-50">
                <button
                  onClick={() => setShowMembersModal(false)}
                  className="w-full px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {lists.map(list => {
            const stats = getTaskStats(list.tasks);
            return (
              <div key={list.id} className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 flex items-center justify-between" style={{ borderLeft: `4px solid ${list.color}` }}>
                  <div className="flex items-center gap-3 flex-1">
                    <button
                      onClick={() => toggleListCollapse(list.id)}
                      className="text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {list.collapsed ? <ChevronRight size={20} /> : <ChevronDown size={20} />}
                    </button>
                    
                    {editingList === list.id ? (
                      <input
                        type="text"
                        defaultValue={list.name}
                        autoFocus
                        onBlur={(e) => updateListName(list.id, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') updateListName(list.id, e.target.value);
                          if (e.key === 'Escape') setEditingList(null);
                        }}
                        className="text-xl font-semibold text-slate-800 border-b-2 border-blue-500 outline-none px-1"
                      />
                    ) : (
                      <h2 className="text-xl font-semibold text-slate-800">{list.name}</h2>
                    )}
                    
                    <span className="text-sm text-slate-500">
                      {stats.completed}/{stats.total}
                    </span>

                    <div className="relative">
                      <button
                        onClick={() => setShowPrivacyMenu(showPrivacyMenu === list.id ? null : list.id)}
                        className={`p-1.5 rounded transition-colors ${
                          list.privacy === 'private' 
                            ? 'text-slate-500 hover:bg-slate-100' 
                            : 'text-blue-600 hover:bg-blue-50'
                        }`}
                        title={list.privacy === 'private' ? 'Private' : 'Shared'}
                      >
                        {list.privacy === 'private' ? <Lock size={16} /> : <Users size={16} />}
                      </button>

                      {showPrivacyMenu === list.id && (
                        <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-slate-200 z-50">
                          <div className="p-2">
                            <button
                              onClick={() => updateListPrivacy(list.id, 'private')}
                              className={`w-full flex items-center gap-3 px-3 py-2 rounded hover:bg-slate-50 transition-colors ${
                                list.privacy === 'private' ? 'bg-slate-100' : ''
                              }`}
                            >
                              <Lock size={18} className="text-slate-600" />
                              <div className="text-left">
                                <div className="font-medium text-slate-800">Private</div>
                                <div className="text-xs text-slate-500">Only you can see this</div>
                              </div>
                            </button>
                            
                            <button
                              onClick={() => updateListPrivacy(list.id, 'shared')}
                              className={`w-full flex items-center gap-3 px-3 py-2 rounded hover:bg-slate-50 transition-colors ${
                                list.privacy === 'shared' ? 'bg-slate-100' : ''
                              }`}
                            >
                              <Users size={18} className="text-blue-600" />
                              <div className="text-left">
                                <div className="font-medium text-slate-800">Shared</div>
                                <div className="text-xs text-slate-500">Share with team members</div>
                              </div>
                            </button>

                            {list.privacy === 'shared' && (
                              <>
                                <div className="border-t border-slate-200 my-2"></div>
                                <div className="px-3 py-2">
                                  <div className="text-xs font-medium text-slate-600 mb-2">Shared with:</div>
                                  <div className="space-y-1">
                                    {teamMembers.map(member => (
                                      <label key={member.id} className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 p-1 rounded">
                                        <input
                                          type="checkbox"
                                          checked={list.sharedWith.includes(member.id)}
                                          onChange={() => toggleShareWithMember(list.id, member.id)}
                                          className="rounded text-blue-600"
                                        />
                                        <div 
                                          className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium"
                                          style={{ backgroundColor: member.color }}
                                        >
                                          {member.avatar}
                                        </div>
                                        <span className="text-sm text-slate-700">{member.name}</span>
                                      </label>
                                    ))}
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
                      onClick={() => setEditingList(list.id)}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => deleteList(list.id)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {!list.collapsed && (
                  <div className="px-4 pb-4">
                    <div className="space-y-2">
                      {list.tasks.map(task => {
                        const assignee = getAssigneeName(task.assignee);
                        return (
                          <div key={task.id} className="group">
                            {editingTask === task.id ? (
                              <div className="p-3 border-2 border-blue-500 rounded-lg bg-slate-50">
                                <div className="space-y-3">
                                  <input
                                    type="text"
                                    defaultValue={task.text}
                                    onBlur={(e) => {
                                      updateTask(list.id, task.id, { text: e.target.value });
                                    }}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  />
                                  
                                  <div className="grid grid-cols-2 gap-3">
                                    <div className="relative">
                                      <label className="block text-xs text-slate-600 mb-1">Assignee</label>
                                      <button
                                        onClick={() => setShowAssigneeDropdown(showAssigneeDropdown === task.id ? null : task.id)}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm flex items-center gap-2 bg-white hover:bg-slate-50"
                                      >
                                        {assignee ? (
                                          <>
                                            <div 
                                              className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium"
                                              style={{ backgroundColor: assignee.color }}
                                            >
                                              {assignee.avatar}
                                            </div>
                                            <span className="flex-1 text-left">{assignee.name}</span>
                                          </>
                                        ) : (
                                          <span className="flex-1 text-left text-slate-400">Select assignee...</span>
                                        )}
                                        <ChevronDown size={16} className="text-slate-400" />
                                      </button>

                                      {showAssigneeDropdown === task.id && (
                                        <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-slate-200 z-50 max-h-48 overflow-y-auto">
                                          <button
                                            onClick={() => {
                                              updateTask(list.id, task.id, { assignee: null });
                                              setShowAssigneeDropdown(null);
                                            }}
                                            className="w-full px-3 py-2 text-left hover:bg-slate-50 text-sm text-slate-500"
                                          >
                                            Unassigned
                                          </button>
                                          {teamMembers.map(member => (
                                            <button
                                              key={member.id}
                                              onClick={() => {
                                                updateTask(list.id, task.id, { assignee: member.id });
                                                setShowAssigneeDropdown(null);
                                              }}
                                              className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2"
                                            >
                                              <div 
                                                className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium"
                                                style={{ backgroundColor: member.color }}
                                              >
                                                {member.avatar}
                                              </div>
                                              <span className="text-sm text-slate-700">{member.name}</span>
                                            </button>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                    
                                    <div>
                                      <label className="block text-xs text-slate-600 mb-1">Due Date</label>
                                      <input
                                        type="date"
                                        defaultValue={task.dueDate}
                                        onChange={(e) => {
                                          updateTask(list.id, task.id, { dueDate: e.target.value });
                                        }}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                      />
                                    </div>
                                  </div>
                                  
                                  <div className="relative">
                                    <label className="block text-xs text-slate-600 mb-1">Tags</label>
                                    <button
                                      onClick={() => setShowTagsDropdown(showTagsDropdown === task.id ? null : task.id)}
                                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm flex items-center gap-2 bg-white hover:bg-slate-50 min-h-[40px]"
                                    >
                                      <div className="flex-1 flex flex-wrap gap-1">
                                        {task.tags.length > 0 ? (
                                          task.tags.map(tagId => {
                                            const tag = getTagById(tagId);
                                            return tag ? (
                                              <span
                                                key={tagId}
                                                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-white"
                                                style={{ backgroundColor: tag.color }}
                                              >
                                                {tag.name}
                                              </span>
                                            ) : null;
                                          })
                                        ) : (
                                          <span className="text-slate-400">Add tags...</span>
                                        )}
                                      </div>
                                      <ChevronDown size={16} className="text-slate-400 flex-shrink-0" />
                                    </button>

                                    {showTagsDropdown === task.id && (
                                      <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-slate-200 z-50 max-h-64 overflow-y-auto">
                                        <div className="p-2">
                                          {availableTags.map(tag => (
                                            <label
                                              key={tag.id}
                                              className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 rounded cursor-pointer"
                                            >
                                              <input
                                                type="checkbox"
                                                checked={task.tags.includes(tag.id)}
                                                onChange={() => toggleTaskTag(list.id, task.id, tag.id)}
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
                                  
                                  <div className="flex justify-end">
                                    <button
                                      onClick={() => setEditingTask(null)}
                                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                                    >
                                      Done
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div
                                onClick={() => setEditingTask(task.id)}
                                className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                              >
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleTask(list.id, task.id);
                                  }}
                                  className="flex-shrink-0"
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
                                  <div className={`${task.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                                    {task.text}
                                  </div>
                                  
                                  <div className="flex items-center gap-3 mt-1">
                                    {assignee && (
                                      <div className="flex items-center gap-1 text-xs text-slate-500">
                                        <div 
                                          className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-medium"
                                          style={{ backgroundColor: assignee.color }}
                                        >
                                          {assignee.avatar}
                                        </div>
                                        <span>{assignee.name}</span>
                                      </div>
                                    )}
                                    
                                    {task.dueDate && (
                                      <div className={`flex items-center gap-1 text-xs ${
                                        isOverdue(task.dueDate) && !task.completed
                                          ? 'text-red-600 font-medium'
                                          : 'text-slate-500'
                                      }`}>
                                        <Calendar size={12} />
                                        <span>{formatDate(task.dueDate)}</span>
                                      </div>
                                    )}
                                    
                                    {task.tags.length > 0 && (
                                      <div className="flex items-center gap-1 flex-wrap">
                                        {task.tags.map(tagId => {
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
                                    )}
                                  </div>
                                </div>
                                
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteTask(list.id, task.id);
                                  }}
                                  className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-600 transition-all"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        placeholder="Add a task..."
                        value={newTaskText[list.id] || ''}
                        onChange={(e) => setNewTaskText({ ...newTaskText, [list.id]: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') addTask(list.id);
                        }}
                        className="flex-1 px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <button
                        onClick={() => addTask(list.id)}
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
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="List name..."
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
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  onClick={addList}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add
                </button>
                <button
                  onClick={() => {
                    setShowNewList(false);
                    setNewListName('');
                  }}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowNewList(true)}
              className="w-full p-4 border-2 border-dashed border-slate-300 rounded-lg text-slate-600 hover:border-slate-400 hover:text-slate-700 transition-colors flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              <span>Add New List</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}