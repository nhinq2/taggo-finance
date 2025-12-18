import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { useTranslation } from '../context/i18nContext';

export default function TeamMembersModal({
  showMembersModal, setShowMembersModal
}:{
  showMembersModal: boolean;
  setShowMembersModal: (show: boolean) => void;
}) {
  const { t } = useTranslation();
  const [teamMembers, setTeamMembers] = useState([
    { id: 1, name: 'John Doe', email: 'john@example.com', avatar: 'JD', color: '#3b82f6' },
    { id: 2, name: 'Sarah Smith', email: 'sarah@example.com', avatar: 'SS', color: '#8b5cf6' },
    { id: 3, name: 'Mike Johnson', email: 'mike@example.com', avatar: 'MJ', color: '#ec4899' },
    { id: 4, name: 'Emily Brown', email: 'emily@example.com', avatar: 'EB', color: '#10b981' },
    { id: 5, name: 'David Lee', email: 'david@example.com', avatar: 'DL', color: '#f59e0b' }
  ]);

  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberName, setNewMemberName] = useState('');

  return (

    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">{t('teamMembers.title')}</h2>
            <p className="text-sm text-slate-600 mt-1">{t('teamMembers.subtitle')}</p>
          </div>
          <button
            onClick={() => setShowMembersModal(false)}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X size={20} className="text-slate-600" />
          </button>
        </div>

        <div className="p-6 border-b border-slate-200 bg-slate-50">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">{t('teamMembers.addNewMember')}</h3>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder={t('teamMembers.namePlaceholder')}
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
          <h3 className="text-sm font-semibold text-slate-700 mb-3">{t('teamMembers.currentMembers', { count: teamMembers.length })}</h3>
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
            className="w-full px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-white dark:bg-slate-900 transition-colors"
          >
            {t('common.done')}
          </button>
        </div>
      </div>
    </div>

  );
}