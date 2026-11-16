import React, { useState, useEffect } from 'react';
import {
  CheckSquare,
  Plus,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  User,
  Filter,
  CheckCircle2,
  AlertCircle,
  Edit2,
  Trash2,
  Search,
  X
} from 'lucide-react';
import { dbService } from '../services/dbService';
import { isDemoRecord } from '../utils/demoHelper';
import CreateTaskModal from '../components/modals/CreateTaskModal';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [scopeFilter, setScopeFilter] = useState('all'); // 'all' | 'real' | 'demo'
  const [viewMode, setViewMode] = useState('weekly'); // 'daily' | 'weekly' | 'monthly' | 'kanban'
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(new Date().toISOString().split('T')[0]);

  // Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskInitialDate, setTaskInitialDate] = useState(null);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const data = await dbService.getTasks();
      setTasks(data || []);
    } catch (err) {
      console.error('Failed to load tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleToggleTask = async (task) => {
    const newStatus = task.status === 'completed' ? 'in_progress' : 'completed';
    await dbService.updateTask(task.id, { status: newStatus });
    loadTasks();
  };

  const handleDeleteTask = async (id) => {
    if (window.confirm('Delete this task?')) {
      await dbService.deleteTask(id);
      loadTasks();
    }
  };

  const openAddTaskForDate = (dateStr) => {
    setTaskInitialDate(dateStr);
    setEditingTask(null);
    setIsCreateOpen(true);
  };

  // ==========================================
  // HELPER DATE FUNCTIONS
  // ==========================================
  const formatDateStr = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  // Get start of current week (Monday)
  const getStartOfWeek = (d) => {
    const date = new Date(d);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    return new Date(date.setDate(diff));
  };

  // Generate 7 days of the active week
  const getWeekDays = () => {
    const start = getStartOfWeek(currentDate);
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      days.push(d);
    }
    return days;
  };

  // Generate calendar days for monthly view
  const getMonthCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    const daysInMonth = lastDayOfMonth.getDate();
    const startDayOfWeek = (firstDayOfMonth.getDay() + 6) % 7; // Monday = 0

    const calendarCells = [];

    // Prev month padding
    for (let i = startDayOfWeek; i > 0; i--) {
      const d = new Date(year, month, 1 - i);
      calendarCells.push({ date: d, isCurrentMonth: false });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const d = new Date(year, month, i);
      calendarCells.push({ date: d, isCurrentMonth: true });
    }

    // Next month padding to round up to full weeks
    const remaining = 7 - (calendarCells.length % 7);
    if (remaining < 7) {
      for (let i = 1; i <= remaining; i++) {
        const d = new Date(year, month + 1, i);
        calendarCells.push({ date: d, isCurrentMonth: false });
      }
    }

    return calendarCells;
  };

  // Navigation handlers
  const handlePrev = () => {
    const next = new Date(currentDate);
    if (viewMode === 'daily') {
      next.setDate(next.getDate() - 1);
      setSelectedDay(formatDateStr(next));
    } else if (viewMode === 'weekly') {
      next.setDate(next.getDate() - 7);
    } else if (viewMode === 'monthly') {
      next.setMonth(next.getMonth() - 1);
    }
    setCurrentDate(next);
  };

  const handleNext = () => {
    const next = new Date(currentDate);
    if (viewMode === 'daily') {
      next.setDate(next.getDate() + 1);
      setSelectedDay(formatDateStr(next));
    } else if (viewMode === 'weekly') {
      next.setDate(next.getDate() + 7);
    } else if (viewMode === 'monthly') {
      next.setMonth(next.getMonth() + 1);
    }
    setCurrentDate(next);
  };

  const handleToday = () => {
    const now = new Date();
    setCurrentDate(now);
    setSelectedDay(formatDateStr(now));
  };

  const weekDays = getWeekDays();
  const monthCalendar = getMonthCalendar();

  const filteredTasks = tasks.filter((t) => {
    const isDemo = isDemoRecord(t);
    if (scopeFilter === 'real' && isDemo) return false;
    if (scopeFilter === 'demo' && !isDemo) return false;

    const q = searchQuery.toLowerCase();
    return (
      !searchQuery ||
      t.title?.toLowerCase().includes(q) ||
      t.assigned_to_name?.toLowerCase().includes(q) ||
      t.department?.toLowerCase().includes(q) ||
      t.priority?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>Task & Operations Management</h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
            Schedule and track agency deliverables across daily, weekly and monthly views
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => {
            setTaskInitialDate(selectedDay);
            setEditingTask(null);
            setIsCreateOpen(true);
          }}
          style={{ padding: '9px 18px' }}
        >
          <Plus size={15} /> Add New Task
        </button>
      </div>

      {/* Unified Toolbar & Filters */}
      <div className="erp-card" style={{ marginBottom: '24px' }}>
        <div className="erp-toolbar">
          {/* Row 1: Search & Right Scope Filter */}
          <div className="erp-toolbar-row">
            <div className="erp-search-box">
              <Search size={15} className="erp-search-icon" />
              <input
                type="text"
                placeholder="Search tasks by title, assignee, or priority..."
                className="erp-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="erp-search-clear"
                  onClick={() => setSearchQuery('')}
                  title="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="erp-toolbar-actions">
              <div className="tabs-group">
                <button
                  type="button"
                  className={`tab-btn ${scopeFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setScopeFilter('all')}
                >
                  All ({tasks.length})
                </button>
                <button
                  type="button"
                  className={`tab-btn ${scopeFilter === 'real' ? 'active' : ''}`}
                  onClick={() => setScopeFilter('real')}
                >
                  🏢 Real ({tasks.filter((t) => !isDemoRecord(t)).length})
                </button>
                <button
                  type="button"
                  className={`tab-btn ${scopeFilter === 'demo' ? 'active' : ''}`}
                  onClick={() => setScopeFilter('demo')}
                >
                  🧪 Demo ({tasks.filter((t) => isDemoRecord(t)).length})
                </button>
              </div>
            </div>
          </div>

          <div className="erp-toolbar-divider" />

          {/* Row 2: View Modes & Date Navigator */}
          <div className="erp-toolbar-row">
            <div className="tabs-group">
              <button
                type="button"
                className={`tab-btn ${viewMode === 'daily' ? 'active' : ''}`}
                onClick={() => {
                  setViewMode('daily');
                  setSelectedDay(formatDateStr(currentDate));
                }}
              >
                📅 Daily View
              </button>
              <button
                type="button"
                className={`tab-btn ${viewMode === 'weekly' ? 'active' : ''}`}
                onClick={() => setViewMode('weekly')}
              >
                📆 Weekly View
              </button>
              <button
                type="button"
                className={`tab-btn ${viewMode === 'monthly' ? 'active' : ''}`}
                onClick={() => setViewMode('monthly')}
              >
                🗓️ Month-Wise View
              </button>
              <button
                type="button"
                className={`tab-btn ${viewMode === 'kanban' ? 'active' : ''}`}
                onClick={() => setViewMode('kanban')}
              >
                📋 Kanban Board
              </button>
            </div>

            {/* Date Navigator */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={handleToday}>
                Today
              </button>

              <button className="btn-icon" onClick={handlePrev} title="Previous">
                <ChevronLeft size={18} />
              </button>

              <span style={{ fontWeight: 700, fontSize: '14px', minWidth: '170px', textAlign: 'center' }}>
                {viewMode === 'daily' &&
                  new Date(selectedDay).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                {viewMode === 'weekly' &&
                  `Week of ${weekDays[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekDays[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
                {viewMode === 'monthly' &&
                  currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                {viewMode === 'kanban' && 'All Active Tasks'}
              </span>

              <button className="btn-icon" onClick={handleNext} title="Next">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ==========================================
          1. DAILY VIEW
          ========================================== */}
      {viewMode === 'daily' && (() => {
        const dayTasks = filteredTasks.filter((t) => t.due_date === selectedDay || t.start_date === selectedDay);
        const completedDayTasks = dayTasks.filter((t) => t.status === 'completed');

        return (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px' }}>
            {/* Left: Day's Tasks */}
            <div className="erp-card">
              <div className="erp-card-header">
                <div>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>
                    Schedule for {new Date(selectedDay).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                  </h3>
                  <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                    {dayTasks.length === 0
                      ? 'No tasks assigned for this day.'
                      : `${completedDayTasks.length} of ${dayTasks.length} tasks completed`}
                  </p>
                </div>

                <button
                  className="btn btn-outline"
                  style={{ padding: '6px 14px', fontSize: '12.5px' }}
                  onClick={() => openAddTaskForDate(selectedDay)}
                >
                  <Plus size={14} /> Add Task for Today
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {dayTasks.map((tsk) => {
                  const isDone = tsk.status === 'completed';
                  return (
                    <div
                      key={tsk.id}
                      style={{
                        padding: '16px',
                        background: 'rgba(255, 255, 255, 0.03)',
                        borderRadius: '8px',
                        border: '1px solid var(--border-color)',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '14px',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => handleToggleTask(tsk)}
                        style={{ width: '18px', height: '18px', marginTop: '3px', cursor: 'pointer', accentColor: 'var(--color-accent)' }}
                      />

                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <h4
                              style={{
                                margin: '0 0 4px 0',
                                fontSize: '15px',
                                fontWeight: 600,
                                textDecoration: isDone ? 'line-through' : 'none',
                                color: isDone ? 'var(--text-secondary)' : 'var(--text-primary)'
                              }}
                            >
                              {tsk.title}
                            </h4>
                            {isDemoRecord(tsk) && <span className="demo-pill">🧪 DEMO</span>}
                          </div>

                          <span className={`badge badge-priority-${tsk.priority || 'medium'}`}>
                            {tsk.priority}
                          </span>
                        </div>

                        {tsk.description && (
                          <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                            {tsk.description}
                          </p>
                        )}

                        <div style={{ display: 'flex', gap: '14px', alignItems: 'center', fontSize: '12px', color: 'var(--text-secondary)' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <User size={13} color="var(--color-accent)" />
                            {tsk.assigned_name || 'Unassigned'}
                          </span>
                          <span>•</span>
                          <span>{tsk.department}</span>
                          {tsk.estimated_hours && (
                            <>
                              <span>•</span>
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Clock size={13} /> {tsk.estimated_hours} hrs
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button
                          className="btn-icon"
                          onClick={() => {
                            setEditingTask(tsk);
                            setIsCreateOpen(true);
                          }}
                          title="Edit Task"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          className="btn-icon"
                          onClick={() => handleDeleteTask(tsk.id)}
                          title="Delete Task"
                        >
                          <Trash2 size={14} color="#ef4444" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {dayTasks.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    <Calendar size={36} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
                    <p style={{ margin: 0, fontSize: '14px' }}>Clear schedule for this date.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Quick Day Picker & Summary */}
            <div className="erp-card">
              <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: 600 }}>Jump to Date</h4>
              <input
                type="date"
                className="erp-input"
                style={{ marginBottom: '20px' }}
                value={selectedDay}
                onChange={(e) => {
                  setSelectedDay(e.target.value);
                  setCurrentDate(new Date(e.target.value));
                }}
              />

              <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: 600 }}>Week at a Glance</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {weekDays.map((d) => {
                  const dStr = formatDateStr(d);
                  const count = filteredTasks.filter((t) => t.due_date === dStr).length;
                  const isCurrent = dStr === selectedDay;
                  return (
                    <button
                      key={dStr}
                      type="button"
                      onClick={() => setSelectedDay(dStr)}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        background: isCurrent ? 'rgba(20, 158, 209, 0.15)' : 'transparent',
                        border: isCurrent ? '1px solid var(--color-accent)' : '1px solid transparent',
                        color: isCurrent ? 'var(--color-accent)' : 'var(--text-secondary)',
                        cursor: 'pointer',
                        fontSize: '13px'
                      }}
                    >
                      <span>{d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                      <span style={{ background: count > 0 ? 'var(--color-accent)' : 'rgba(255, 255, 255, 0.1)', color: '#fff', fontSize: '11px', padding: '1px 7px', borderRadius: '10px' }}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ==========================================
          2. WEEKLY VIEW (7-Day Column Board)
          ========================================== */}
      {viewMode === 'weekly' && (
        <div style={{ width: '100%', maxWidth: '100%', overflowX: 'auto', WebkitOverflowScrolling: 'touch', paddingBottom: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(130px, 1fr))', gap: '10px', minWidth: '920px' }}>
            {weekDays.map((d) => {
              const dateStr = formatDateStr(d);
              const isToday = dateStr === formatDateStr(new Date());
              const dayTasks = filteredTasks.filter((t) => t.due_date === dateStr || t.start_date === dateStr);

              return (
                <div
                  key={dateStr}
                  style={{
                    background: isToday ? 'rgba(20, 158, 209, 0.05)' : 'var(--glass-bg)',
                    border: isToday ? '2px solid var(--color-accent)' : '1px solid var(--border-color)',
                    borderRadius: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    minHeight: '480px'
                  }}
                >
                  {/* Column Day Header */}
                  <div
                    style={{
                      padding: '10px 12px',
                      borderBottom: '1px solid var(--border-color)',
                      background: isToday ? 'rgba(20, 158, 209, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: isToday ? 'var(--color-accent)' : 'var(--text-secondary)' }}>
                        {d.toLocaleDateString('en-US', { weekday: 'short' })}
                      </div>
                      <div style={{ fontSize: '16px', fontWeight: 800 }}>
                        {d.getDate()}
                      </div>
                    </div>

                    <button
                      className="btn-icon"
                      onClick={() => openAddTaskForDate(dateStr)}
                      title={`Add task for ${dateStr}`}
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  {/* Tasks List */}
                  <div style={{ padding: '8px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                    {dayTasks.map((tsk) => {
                      const isDone = tsk.status === 'completed';
                      return (
                        <div
                          key={tsk.id}
                          style={{
                            background: 'rgba(255, 255, 255, 0.03)',
                            border: '1px solid var(--border-color)',
                            borderRadius: '6px',
                            padding: '10px',
                            fontSize: '12px',
                            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.2)',
                            overflow: 'hidden'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                            <span className={`badge badge-priority-${tsk.priority || 'medium'}`} style={{ fontSize: '9px', padding: '2px 6px' }}>
                              {tsk.priority}
                            </span>
                            <input
                              type="checkbox"
                              checked={isDone}
                              onChange={() => handleToggleTask(tsk)}
                              style={{ cursor: 'pointer', accentColor: 'var(--color-accent)', width: '15px', height: '15px' }}
                            />
                          </div>

                          <div
                            style={{
                              fontWeight: 600,
                              marginBottom: '6px',
                              lineHeight: '1.4',
                              textDecoration: isDone ? 'line-through' : 'none',
                              color: isDone ? 'var(--text-secondary)' : 'var(--text-primary)',
                              wordBreak: 'break-word',
                              overflowWrap: 'anywhere'
                            }}
                          >
                            <span>{tsk.title}</span>
                            {isDemoRecord(tsk) && <span className="demo-pill" style={{ fontSize: '8.5px', padding: '1px 4px', marginLeft: '4px' }}>🧪 DEMO</span>}
                          </div>

                          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '80px' }} title={tsk.assigned_name}>
                              {tsk.assigned_name?.split(' ')[0] || 'Staff'}
                            </span>
                            <button
                              className="btn-icon"
                              style={{ padding: '2px' }}
                              onClick={() => {
                                setEditingTask(tsk);
                                setIsCreateOpen(true);
                              }}
                              title="Edit Task"
                            >
                              <Edit2 size={12} />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {dayTasks.length === 0 && (
                      <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '11px', padding: '24px 0', opacity: 0.5 }}>
                        No tasks
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==========================================
          3. MONTH-WISE VIEW (Interactive Calendar Grid)
          ========================================== */}
      {viewMode === 'monthly' && (
        <div className="erp-card" style={{ width: '100%', maxWidth: '100%', overflowX: 'auto', padding: '16px' }}>
          <div style={{ minWidth: '650px' }}>
            {/* Day of Week Headers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', fontWeight: 700, fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-secondary)', paddingBottom: '12px', borderBottom: '1px solid var(--border-color)' }}>
              <div>Mon</div>
              <div>Tue</div>
              <div>Wed</div>
              <div>Thu</div>
              <div>Fri</div>
              <div>Sat</div>
              <div>Sun</div>
            </div>

            {/* Calendar Grid Cells */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '1px', background: 'var(--border-color)', marginTop: '8px' }}>
              {monthCalendar.map(({ date, isCurrentMonth }, idx) => {
                const dateStr = formatDateStr(date);
                const isToday = dateStr === formatDateStr(new Date());
                const dayTasks = filteredTasks.filter((t) => t.due_date === dateStr);

                return (
                  <div
                    key={idx}
                    onClick={() => openAddTaskForDate(dateStr)}
                    style={{
                      minHeight: '110px',
                      background: isToday ? 'rgba(20, 158, 209, 0.08)' : 'var(--bg-secondary)',
                      padding: '8px',
                      opacity: isCurrentMonth ? 1 : 0.4,
                      cursor: 'pointer',
                      transition: 'background 0.2s',
                      position: 'relative'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = isToday ? 'rgba(20, 158, 209, 0.08)' : 'var(--bg-secondary)';
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span
                        style={{
                          fontSize: '13px',
                          fontWeight: isToday ? 800 : 600,
                          color: isToday ? 'var(--color-accent)' : 'inherit',
                          background: isToday ? 'rgba(20, 158, 209, 0.2)' : 'transparent',
                          padding: isToday ? '2px 6px' : '0',
                          borderRadius: '4px'
                        }}
                      >
                        {date.getDate()}
                      </span>

                      {dayTasks.length > 0 && (
                        <span style={{ fontSize: '10px', background: 'var(--color-accent)', color: '#fff', padding: '1px 5px', borderRadius: '10px' }}>
                          {dayTasks.length}
                        </span>
                      )}
                    </div>

                    {/* Task Chips */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {dayTasks.slice(0, 3).map((tsk) => (
                        <div
                          key={tsk.id}
                          style={{
                            fontSize: '11px',
                            padding: '2px 6px',
                            borderRadius: '3px',
                            background: tsk.priority === 'urgent' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(255, 255, 255, 0.06)',
                            color: tsk.priority === 'urgent' ? '#ef4444' : 'var(--text-primary)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                          title={tsk.title}
                        >
                          {tsk.title}
                        </div>
                      ))}
                      {dayTasks.length > 3 && (
                        <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                          +{dayTasks.length - 3} more...
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          4. KANBAN STATUS BOARD
          ========================================== */}
      {viewMode === 'kanban' && (
        <div style={{ width: '100%', maxWidth: '100%', overflowX: 'auto', WebkitOverflowScrolling: 'touch', paddingBottom: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(220px, 1fr))', gap: '16px', minWidth: '880px' }}>
            {[
              { id: 'todo', label: 'To Do', color: '#94a3b8' },
              { id: 'in_progress', label: 'In Progress', color: '#38bdf8' },
              { id: 'review', label: 'In Review', color: '#f59e0b' },
              { id: 'completed', label: 'Completed', color: '#22c55e' }
            ].map((col) => {
              const colTasks = filteredTasks.filter((t) => (t.status || 'todo') === col.id);
              return (
                <div
                  key={col.id}
                  style={{
                    background: 'var(--glass-bg)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    padding: '16px',
                    minHeight: '520px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', borderBottom: `2px solid ${col.color}`, paddingBottom: '8px' }}>
                    <div style={{ fontWeight: 700, fontSize: '14px', color: col.color }}>
                      {col.label}
                    </div>
                    <span style={{ fontSize: '12px', background: 'rgba(255, 255, 255, 0.08)', padding: '2px 8px', borderRadius: '10px' }}>
                      {colTasks.length}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {colTasks.map((tsk) => (
                      <div
                        key={tsk.id}
                        style={{
                          background: 'rgba(255, 255, 255, 0.03)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '6px',
                          padding: '12px',
                          fontSize: '13px'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <span className={`badge badge-priority-${tsk.priority || 'medium'}`} style={{ fontSize: '10px' }}>
                            {tsk.priority}
                          </span>
                          <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                            {tsk.due_date}
                          </div>
                        </div>

                        <div style={{ fontWeight: 600, marginBottom: '6px', lineHeight: '1.4' }}>
                          {tsk.title}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '8px', marginTop: '8px' }}>
                          <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                            {tsk.assigned_name}
                          </span>

                          <div style={{ display: 'flex', gap: '2px' }}>
                            <button
                              className="btn-icon"
                              onClick={() => {
                                setEditingTask(tsk);
                                setIsCreateOpen(true);
                              }}
                            >
                              <Edit2 size={13} />
                            </button>
                            <button
                              className="btn-icon"
                              onClick={() => handleDeleteTask(tsk.id)}
                            >
                              <Trash2 size={13} color="#ef4444" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Task Modal */}
      <CreateTaskModal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setEditingTask(null);
          setTaskInitialDate(null);
        }}
        initialData={editingTask}
        initialDate={taskInitialDate}
        onSuccess={() => loadTasks()}
      />
    </div>
  );
};

export default Tasks;

