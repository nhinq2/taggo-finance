import React, { useState } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, CheckCircle, Clock, Calendar, Tag, AlertCircle } from 'lucide-react';

export default function TaskReports() {
  // Sample data - in real app, this would come from your MongoDB queries
  const [timeRange, setTimeRange] = useState('week');

  // Task completion over time
  const completionData = [
    { date: 'Mon', completed: 12, pending: 8 },
    { date: 'Tue', completed: 15, pending: 10 },
    { date: 'Wed', completed: 18, pending: 7 },
    { date: 'Thu', completed: 14, pending: 12 },
    { date: 'Fri', completed: 20, pending: 5 },
    { date: 'Sat', completed: 10, pending: 3 },
    { date: 'Sun', completed: 8, pending: 6 }
  ];

  // Tasks by status
  const statusData = [
    { name: 'Completed', value: 97, color: '#10b981' },
    { name: 'In Progress', value: 45, color: '#f59e0b' },
    { name: 'To Do', value: 32, color: '#3b82f6' },
    { name: 'Overdue', value: 8, color: '#ef4444' }
  ];

  // Tasks by member
  const memberData = [
    { name: 'John Doe', tasks: 28, completed: 24 },
    { name: 'Sarah Smith', tasks: 32, completed: 28 },
    { name: 'Mike Johnson', tasks: 25, completed: 18 },
    { name: 'Emily Brown', tasks: 30, completed: 26 },
    { name: 'David Lee', tasks: 22, completed: 20 }
  ];

  // Tasks by tag
  const tagData = [
    { name: 'Urgent', count: 15, color: '#ef4444' },
    { name: 'Feature', count: 28, color: '#8b5cf6' },
    { name: 'Bug', count: 12, color: '#dc2626' },
    { name: 'Design', count: 18, color: '#ec4899' },
    { name: 'Backend', count: 22, color: '#3b82f6' }
  ];

  // Productivity trend
  const productivityData = [
    { week: 'Week 1', efficiency: 72 },
    { week: 'Week 2', efficiency: 78 },
    { week: 'Week 3', efficiency: 85 },
    { week: 'Week 4', efficiency: 82 }
  ];

  // Summary stats
  const stats = [
    { label: 'Total Tasks', value: '182', icon: CheckCircle, color: 'bg-blue-500', change: '+12%' },
    { label: 'Completed', value: '97', icon: TrendingUp, color: 'bg-green-500', change: '+8%' },
    { label: 'Overdue', value: '8', icon: AlertCircle, color: 'bg-red-500', change: '-3%' },
    { label: 'Team Members', value: '5', icon: Users, color: 'bg-purple-500', change: '+1' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">Reports & Analytics</h1>
          <p className="text-slate-600">Track your team's productivity and task completion</p>
        </div>

        {/* Time Range Selector */}
        <div className="mb-6 flex gap-2">
          {['week', 'month', 'quarter', 'year'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeRange === range
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </button>
          ))}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <stat.icon size={24} className="text-white" />
                </div>
                <span className="text-sm font-medium text-green-600">{stat.change}</span>
              </div>
              <h3 className="text-3xl font-bold text-slate-800 mb-1">{stat.value}</h3>
              <p className="text-slate-600 text-sm">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Completion Trend */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-slate-800">Task Completion Trend</h3>
              <Calendar size={20} className="text-slate-400" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={completionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#ffffff', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Bar dataKey="completed" fill="#10b981" name="Completed" radius={[8, 8, 0, 0]} />
                <Bar dataKey="pending" fill="#f59e0b" name="Pending" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Tasks by Status */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-slate-800">Tasks by Status</h3>
              <CheckCircle size={20} className="text-slate-400" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Second Row Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Team Performance */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-slate-800">Team Performance</h3>
              <Users size={20} className="text-slate-400" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={memberData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" stroke="#64748b" />
                <YAxis dataKey="name" type="category" stroke="#64748b" width={100} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#ffffff', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Bar dataKey="completed" fill="#10b981" name="Completed" radius={[0, 8, 8, 0]} />
                <Bar dataKey="tasks" fill="#e2e8f0" name="Total Tasks" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Productivity Trend */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-slate-800">Productivity Efficiency</h3>
              <TrendingUp size={20} className="text-slate-400" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={productivityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="week" stroke="#64748b" />
                <YAxis stroke="#64748b" domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#ffffff', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="efficiency" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', r: 6 }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tags Distribution */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-slate-800">Tasks by Tags</h3>
            <Tag size={20} className="text-slate-400" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {tagData.map((tag, index) => (
              <div key={index} className="text-center">
                <div 
                  className="w-full h-32 rounded-lg flex items-end justify-center pb-4 mb-3 relative overflow-hidden"
                  style={{ backgroundColor: `${tag.color}20` }}
                >
                  <div 
                    className="absolute bottom-0 left-0 right-0 transition-all duration-500"
                    style={{ 
                      height: `${(tag.count / 30) * 100}%`,
                      backgroundColor: tag.color
                    }}
                  />
                  <span className="text-2xl font-bold relative z-10" style={{ color: tag.color }}>
                    {tag.count}
                  </span>
                </div>
                <p className="font-medium text-slate-700">{tag.name}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Summary Table */}
        <div className="mt-6 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Recent Activity Summary</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Member</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Total Tasks</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Completed</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">In Progress</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Completion Rate</th>
                </tr>
              </thead>
              <tbody>
                {memberData.map((member, index) => {
                  const rate = ((member.completed / member.tasks) * 100).toFixed(0);
                  return (
                    <tr key={index} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 text-slate-700">{member.name}</td>
                      <td className="py-3 px-4 text-slate-700">{member.tasks}</td>
                      <td className="py-3 px-4 text-green-600 font-medium">{member.completed}</td>
                      <td className="py-3 px-4 text-orange-600 font-medium">{member.tasks - member.completed}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-green-500 transition-all"
                              style={{ width: `${rate}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-slate-600 w-12">{rate}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}