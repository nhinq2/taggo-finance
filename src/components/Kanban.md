{viewMode === 'kanban' ? (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {lists.map(list => {
              const stats = getTaskStats(list.tasks);
              return (
                <div
                  key={list.id}
                  onDragOver={(e) => handleDragOver(e, list.id)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, list.id)}
                  className={`flex-shrink-0 w-80 bg-white rounded-lg shadow-sm border-2 transition-all ${
                    draggedOverList === list.id 
                      ? 'border-blue-400 bg-blue-50' 
                      : 'border-slate-200'
                  }`}
                >
                  <div className="p-4 border-b border-slate-200" style={{ borderTop: `4px solid ${list.color}` }}>
                    <div className="flex items-center justify-between mb-2">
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
                          className="text-lg font-semibold text-slate-800 border-b-2 border-blue-500 outline-none px-1 flex-1"
                        />
                      ) : (
                        <h3 className="text-lg font-semibold text-slate-800">{list.name}</h3>
                      )}
                      
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setEditingList(list.id)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => deleteList(list.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <span>{stats.total} tasks</span>
                    </div>
                  </div>

                  <div className="p-4 space-y-2 max-h-[calc(100vh-350px)] overflow-y-auto">
                    {list.tasks.map(task => (
                      <TaskCard key={task.id} task={task} listId={list.id} list={list} />
                    ))}
                    
                    {list.tasks.length === 0 && (
                      <div className="text-center py-8 text-slate-400 text-sm">
                        Drop tasks here
                      </div>
                    )}
                  </div>

                  <div className="p-4 border-t border-slate-200">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add a task..."
                        value={newTaskText[list.id] || ''}
                        onChange={(e) => setNewTaskText({ ...newTaskText, [list.id]: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') addTask(list.id);
                        }}
                        className="flex-1 px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                      <button
                        onClick={() => addTask(list.id)}
                        className="p-2 text-white rounded-lg hover:opacity-90 transition-opacity"
                        style={{ backgroundColor: list.color }}
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {showNewList ? (
              <div className="flex-shrink-0 w-80 bg-white rounded-lg shadow-sm border border-slate-200 p-4">
                <div className="flex flex-col gap-2">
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
                    className="px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={addList}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                    >
                      Add
                    </button>
                    <button
                      onClick={() => {
                        setShowNewList(false);
                        setNewListName('');
                      }}
                      className="flex-1 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowNewList(true)}
                className="flex-shrink-0 w-80 p-4 border-2 border-dashed border-slate-300 rounded-lg text-slate-600 hover:border-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors flex flex-col items-center justify-center gap-2 h-32"
              >
                <Plus size={24} />
                <span>Add New List</span>
              </button>
            )}
          </div>
        )