import React, { useState, useEffect } from 'react';
import { CheckSquare, X, Check, TestTube, Mail } from 'lucide-react';
import { dbService } from '../../services/dbService';
import { mailService } from '../../services/mailService';
import { SAMPLE_DEMO_DATA } from '../../utils/demoHelper';

const CreateTaskModal = ({
  isOpen,
  onClose,
  onSuccess,
  initialData = null,
  initialDate = null
}) => {
  if (!isOpen) return null;

  const isEdit = Boolean(initialData?.id);

  const [employees, setEmployees] = useState([]);
  const [isDemo, setIsDemo] = useState(
    Boolean(initialData?.title?.startsWith('[Demo]') || initialData?.description?.includes('[DEMO]'))
  );

  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    assigned_to: initialData?.assigned_to || '',
    assigned_name: initialData?.assigned_name || '',
    department: initialData?.department || 'Information & Technology',
    priority: initialData?.priority || 'medium',
    status: initialData?.status || 'todo',
    start_date: initialData?.start_date || initialDate || new Date().toISOString().split('T')[0],
    due_date: initialData?.due_date || initialDate || new Date().toISOString().split('T')[0],
    estimated_hours: initialData?.estimated_hours || 4
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notifyAssignee, setNotifyAssignee] = useState(true);

  useEffect(() => {
    dbService.getEmployees().then((list) => {
      setEmployees(list || []);
      if (!initialData?.assigned_to && list && list.length > 0) {
        setFormData((prev) => ({
          ...prev,
          assigned_to: list[0].id,
          assigned_name: list[0].full_name,
          department: list[0].department
        }));
      }
    });
  }, [initialData]);

  const handleAssigneeChange = (empId) => {
    const emp = employees.find((e) => e.id === empId);
    if (emp) {
      setFormData((prev) => ({
        ...prev,
        assigned_to: emp.id,
        assigned_name: emp.full_name,
        department: emp.department
      }));
    }
  };

  const handleToggleDemo = (checked) => {
    setIsDemo(checked);
    if (checked && !formData.title.startsWith('[Demo]')) {
      setFormData((prev) => ({
        ...prev,
        title: `[Demo] ${prev.title}`,
        description: prev.description.includes('[DEMO]') ? prev.description : `[DEMO] ${prev.description}`
      }));
    } else if (!checked && formData.title.startsWith('[Demo]')) {
      setFormData((prev) => ({
        ...prev,
        title: prev.title.replace('[Demo] ', ''),
        description: prev.description.replace('[DEMO] ', '')
      }));
    }
  };

  const handleAutoFillDemo = () => {
    const sample = SAMPLE_DEMO_DATA.task();
    setIsDemo(true);
    setFormData((prev) => ({
      ...prev,
      title: sample.title,
      description: sample.description,
      priority: sample.priority,
      status: sample.status,
      start_date: sample.start_date,
      due_date: sample.due_date,
      estimated_hours: sample.estimated_hours
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title) return;

    setIsSubmitting(true);
    try {
      const finalTitle = isDemo && !formData.title.startsWith('[Demo]')
        ? `[Demo] ${formData.title}`
        : formData.title;

      const finalDesc = isDemo && !formData.description.includes('[DEMO]')
        ? `[DEMO] ${formData.description}`
        : formData.description;

      let saved;
      if (isEdit) {
        saved = await dbService.updateTask(initialData.id, {
          ...formData,
          title: finalTitle,
          description: finalDesc,
          estimated_hours: Number(formData.estimated_hours || 0)
        });
      } else {
        saved = await dbService.createTask({
          ...formData,
          title: finalTitle,
          description: finalDesc,
          estimated_hours: Number(formData.estimated_hours || 0)
        });
      }

      // Automatically dispatch email notification from tasks@intelloft.in
      if (notifyAssignee && formData.assigned_to) {
        const emp = employees.find((e) => e.id === formData.assigned_to);
        if (emp && emp.email) {
          try {
            await mailService.sendTaskAssignmentEmail({
              task: saved,
              employeeEmail: emp.email,
              employeeName: emp.full_name || formData.assigned_name,
              cc: ['tasks@intelloft.in']
            });
          } catch (mailErr) {
            console.warn('Task assignment email warning:', mailErr);
          }
        }
      }

      if (onSuccess) onSuccess(saved);
      onClose();
    } catch (err) {
      alert(`Error saving task: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="icon-badge">
              <CheckSquare size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
                {isEdit ? 'Edit Task' : 'Assign New Task'}
              </h3>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
                Track deliverables across daily, weekly and monthly schedules
              </p>
            </div>
          </div>
          <button className="btn-close" onClick={onClose}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '20px' }}>
          {/* Demo Toggle Bar */}
          {!isEdit && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: isDemo ? 'rgba(234, 179, 8, 0.1)' : 'rgba(255, 255, 255, 0.02)',
                border: isDemo ? '1px solid rgba(234, 179, 8, 0.35)' : '1px solid var(--border-color)',
                borderRadius: '6px',
                padding: '10px 14px',
                marginBottom: '16px'
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, color: isDemo ? '#eab308' : 'var(--text-primary)' }}>
                <input
                  type="checkbox"
                  checked={isDemo}
                  onChange={(e) => handleToggleDemo(e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: '#eab308', cursor: 'pointer' }}
                />
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <TestTube size={15} /> Set as Test / Demo Task
                </span>
              </label>

              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '3px 8px', fontSize: '11px', borderColor: '#eab308', color: '#eab308' }}
                onClick={handleAutoFillDemo}
              >
                ⚡ Auto-Fill Demo
              </button>
            </div>
          )}

          <div className="form-group" style={{ marginBottom: '14px' }}>
            <label className="erp-label">Task Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. Supabase Edge Functions Deployment & Testing"
              className="erp-input"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div className="form-group" style={{ marginBottom: '14px' }}>
            <label className="erp-label">Description & Acceptance Criteria</label>
            <textarea
              rows={3}
              placeholder="Specify requirements, files, or deliverables..."
              className="erp-input"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="form-grid-2" style={{ marginBottom: '14px' }}>
            <div className="form-group">
              <label className="erp-label">Assigned Employee *</label>
              <select
                className="erp-input"
                value={formData.assigned_to}
                onChange={(e) => handleAssigneeChange(e.target.value)}
              >
                {employees.length === 0 ? (
                  <option value="">No employees found (Add employee first)</option>
                ) : (
                  employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.full_name} ({emp.department})
                    </option>
                  ))
                )}
              </select>
            </div>
            <div className="form-group">
              <label className="erp-label">Priority</label>
              <select
                className="erp-input"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
                <option value="urgent">Urgent Priority</option>
              </select>
            </div>
          </div>

          <div className="form-grid-3" style={{ marginBottom: '14px' }}>
            <div className="form-group">
              <label className="erp-label">Start Date</label>
              <input
                type="date"
                className="erp-input"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="erp-label">Due Date *</label>
              <input
                type="date"
                required
                className="erp-input"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="erp-label">Est. Hours</label>
              <input
                type="number"
                min="0.5"
                step="0.5"
                className="erp-input"
                value={formData.estimated_hours}
                onChange={(e) => setFormData({ ...formData, estimated_hours: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label className="erp-label">Status</label>
            <select
              className="erp-input"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="review">In Review</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* Email Notification to Assignee */}
          <div
            style={{
              background: 'rgba(245, 158, 11, 0.08)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
              borderRadius: '6px',
              padding: '10px 14px',
              marginBottom: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '8px'
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', cursor: 'pointer', margin: 0 }}>
              <input
                type="checkbox"
                checked={notifyAssignee}
                onChange={(e) => setNotifyAssignee(e.target.checked)}
              />
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Mail size={13} color="#f59e0b" />
                Notify assignee via <strong>tasks@intelloft.in</strong>
              </span>
            </label>
            <span style={{ fontSize: '11px', color: '#f59e0b', fontWeight: 600 }}>
              Auto-CC: tasks@intelloft.in
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : <><Check size={14} /> {isEdit ? 'Update Task' : (isDemo ? 'Save Demo Task' : 'Create Task')}</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTaskModal;
