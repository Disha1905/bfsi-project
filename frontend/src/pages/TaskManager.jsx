import { useState } from 'react'
import Sidebar from '../components/common/Sidebar'
import Navbar from '../components/common/Navbar'

// ── Sample Tasks Data ─────────────────────────────────────────
const INITIAL_TASKS = {
  todo: [
    {
      id: 1,
      title: 'Submit KYC Audit Report',
      type: 'KYC & AML',
      deadline: '2026-09-05',
      priority: 'Critical',
      assignee: 'Disha',
      circular: 'RBI/2026/101',
      description: 'Prepare and submit quarterly KYC audit report to RBI as per new guidelines.'
    },
    {
      id: 2,
      title: 'Update AML Policy Document',
      type: 'Reporting',
      deadline: '2026-09-10',
      priority: 'High',
      assignee: 'Team Lead',
      circular: 'RBI/2026/098',
      description: 'Update internal AML policy to reflect new RBI cybersecurity requirements.'
    },
  ],
  inprogress: [
    {
      id: 3,
      title: 'Prepare SEBI Disclosure Report',
      type: 'Reporting & Disclosure',
      deadline: '2026-09-08',
      priority: 'High',
      assignee: 'Disha',
      circular: 'SEBI/HO/2026/089',
      description: 'Prepare quarterly disclosure report for related party transactions.'
    },
    {
      id: 4,
      title: 'Review Cybersecurity Framework',
      type: 'Technology',
      deadline: '2026-09-15',
      priority: 'Critical',
      assignee: 'IT Team',
      circular: 'RBI/2026/098',
      description: 'Review and implement RBI cybersecurity framework requirements.'
    },
  ],
  review: [
    {
      id: 5,
      title: 'IRDAI Grievance Report',
      type: 'Operational',
      deadline: '2026-09-20',
      priority: 'Medium',
      assignee: 'Compliance Team',
      circular: 'IRDAI/2026/045',
      description: 'Compile grievance redressal report for IRDAI submission.'
    },
  ],
  done: [
    {
      id: 6,
      title: 'AMFI Expense Ratio Update',
      type: 'Risk Management',
      deadline: '2026-08-31',
      priority: 'Medium',
      assignee: 'Disha',
      circular: 'AMFI/2026/034',
      description: 'Updated mutual fund expense ratios as per AMFI guidelines.'
    },
  ]
}

const COLUMNS = [
  { key: 'todo',       label: '📋 To Do',       color: '#6b7280' },
  { key: 'inprogress', label: '⚡ In Progress',  color: '#d97706' },
  { key: 'review',     label: '👀 Under Review', color: '#7c3aed' },
  { key: 'done',       label: '✅ Done',         color: '#16a34a' },
]

// ── Priority Badge ────────────────────────────────────────────
function PriorityBadge({ priority }) {
  const colors = {
    Critical: { bg: '#faf5ff', color: '#7c3aed' },
    High:     { bg: '#fef2f2', color: '#dc2626' },
    Medium:   { bg: '#fffbeb', color: '#d97706' },
    Low:      { bg: '#f0fdf4', color: '#16a34a' },
  }
  const c = colors[priority] || colors.Low
  return (
    <span style={{
      backgroundColor: c.bg,
      color: c.color,
      padding: '2px 8px',
      borderRadius: '20px',
      fontSize: '10px',
      fontWeight: '700'
    }}>
      {priority}
    </span>
  )
}

// ── Days Left Badge ───────────────────────────────────────────
function DaysLeft({ deadline }) {
  const days = Math.ceil(
    (new Date(deadline) - new Date()) /
    (1000 * 60 * 60 * 24)
  )
  const color = days < 0
    ? '#dc2626'
    : days <= 3
    ? '#dc2626'
    : days <= 7
    ? '#d97706'
    : '#16a34a'
  const label = days < 0
    ? `${Math.abs(days)}d overdue`
    : `${days}d left`
  return (
    <span style={{
      backgroundColor: color + '15',
      color,
      padding: '2px 8px',
      borderRadius: '20px',
      fontSize: '10px',
      fontWeight: '600'
    }}>
      ⏰ {label}
    </span>
  )
}

// ── Task Card ─────────────────────────────────────────────────
function TaskCard({ task, onMove, onSelect }) {
  return (
    <div
      onClick={() => onSelect(task)}
      style={{
        backgroundColor: 'white',
        borderRadius: '10px',
        padding: '14px',
        marginBottom: '10px',
        border: '1px solid #e5e7eb',
        cursor: 'pointer',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        transition: 'all 0.2s'
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow =
          '0 4px 12px rgba(0,0,0,0.1)'
        e.currentTarget.style.borderColor = '#bfdbfe'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow =
          '0 1px 3px rgba(0,0,0,0.05)'
        e.currentTarget.style.borderColor = '#e5e7eb'
      }}
    >
      {/* Badges Row */}
      <div style={{
        display: 'flex',
        gap: '6px',
        marginBottom: '8px',
        flexWrap: 'wrap'
      }}>
        <PriorityBadge priority={task.priority} />
        <DaysLeft deadline={task.deadline} />
      </div>

      {/* Title */}
      <p style={{
        fontSize: '13px',
        fontWeight: '600',
        color: '#1f2937',
        margin: '0 0 6px 0',
        lineHeight: '1.4'
      }}>
        {task.title}
      </p>

      {/* Type */}
      <p style={{
        fontSize: '11px',
        color: '#6b7280',
        margin: '0 0 10px 0'
      }}>
        🏷️ {task.type}
      </p>

      {/* Footer */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTop: '1px solid #f3f4f6',
        paddingTop: '8px'
      }}>
        <span style={{
          fontSize: '11px',
          color: '#6b7280'
        }}>
          👤 {task.assignee}
        </span>
        <span style={{
          fontSize: '11px',
          color: '#1e40af',
          fontWeight: '500'
        }}>
          {task.circular}
        </span>
      </div>
    </div>
  )
}

// ── Task Detail Modal ─────────────────────────────────────────
function TaskModal({ task, onClose, onStatusChange }) {
  if (!task) return null

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '28px',
        maxWidth: '560px',
        width: '100%',
        maxHeight: '85vh',
        overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>

        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '20px'
        }}>
          <div>
            <div style={{
              display: 'flex',
              gap: '8px',
              marginBottom: '8px'
            }}>
              <PriorityBadge priority={task.priority} />
              <DaysLeft deadline={task.deadline} />
            </div>
            <h2 style={{
              fontSize: '18px',
              fontWeight: '700',
              color: '#1f2937',
              margin: 0,
              lineHeight: '1.4'
            }}>
              {task.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#6b7280'
            }}
          >
            ✕
          </button>
        </div>

        {/* Details Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
          marginBottom: '20px'
        }}>
          {[
            { label: 'Type', value: task.type },
            { label: 'Assignee', value: task.assignee },
            { label: 'Deadline', value: task.deadline },
            { label: 'Circular', value: task.circular },
          ].map((item, i) => (
            <div key={i} style={{
              backgroundColor: '#f9fafb',
              padding: '12px',
              borderRadius: '8px'
            }}>
              <p style={{
                fontSize: '11px',
                color: '#6b7280',
                margin: '0 0 4px 0',
                fontWeight: '600',
                textTransform: 'uppercase'
              }}>
                {item.label}
              </p>
              <p style={{
                fontSize: '14px',
                color: '#1f2937',
                margin: 0,
                fontWeight: '500'
              }}>
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* Description */}
        <div style={{
          backgroundColor: '#eff6ff',
          border: '1px solid #bfdbfe',
          borderRadius: '8px',
          padding: '16px',
          marginBottom: '20px'
        }}>
          <p style={{
            fontSize: '12px',
            fontWeight: '600',
            color: '#1e40af',
            margin: '0 0 8px 0'
          }}>
            📝 Description
          </p>
          <p style={{
            fontSize: '14px',
            color: '#1f2937',
            margin: 0,
            lineHeight: '1.6'
          }}>
            {task.description}
          </p>
        </div>

        {/* Move To Buttons */}
        <div>
          <p style={{
            fontSize: '12px',
            fontWeight: '600',
            color: '#6b7280',
            margin: '0 0 10px 0',
            textTransform: 'uppercase'
          }}>
            Move Task To:
          </p>
          <div style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap'
          }}>
            {COLUMNS.map(col => (
              <button
                key={col.key}
                onClick={() => {
                  onStatusChange(task, col.key)
                  onClose()
                }}
                style={{
                  padding: '8px 16px',
                  backgroundColor: col.color + '15',
                  color: col.color,
                  border: `1px solid ${col.color}40`,
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                {col.label}
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}

// ── Create Task Modal ─────────────────────────────────────────
function CreateTaskModal({ onClose, onCreate }) {
  const [form, setForm] = useState({
    title: '',
    type: 'KYC & AML',
    deadline: '',
    priority: 'Medium',
    assignee: '',
    circular: '',
    description: ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onCreate({
      ...form,
      id: Date.now()
    })
    onClose()
  }

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '28px',
        maxWidth: '500px',
        width: '100%',
        maxHeight: '85vh',
        overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: '700',
            color: '#1f2937',
            margin: 0
          }}>
            ➕ Create New Task
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#6b7280'
            }}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '6px'
            }}>
              Task Title *
            </label>
            <input
              required
              value={form.title}
              onChange={e => setForm({
                ...form, title: e.target.value
              })}
              placeholder="Enter task title"
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* Type & Priority Row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
            marginBottom: '16px'
          }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '6px'
              }}>
                Type
              </label>
              <select
                value={form.type}
                onChange={e => setForm({
                  ...form, type: e.target.value
                })}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              >
                <option>KYC & AML</option>
                <option>Reporting & Disclosure</option>
                <option>Operational Requirement</option>
                <option>Technology & Cybersecurity</option>
                <option>Risk Management</option>
                <option>Penalty & Enforcement</option>
              </select>
            </div>
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '6px'
              }}>
                Priority
              </label>
              <select
                value={form.priority}
                onChange={e => setForm({
                  ...form, priority: e.target.value
                })}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              >
                <option>Critical</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
          </div>

          {/* Deadline & Assignee */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
            marginBottom: '16px'
          }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '6px'
              }}>
                Deadline *
              </label>
              <input
                required
                type="date"
                value={form.deadline}
                onChange={e => setForm({
                  ...form, deadline: e.target.value
                })}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '6px'
              }}>
                Assignee
              </label>
              <input
                value={form.assignee}
                onChange={e => setForm({
                  ...form, assignee: e.target.value
                })}
                placeholder="Name"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          {/* Circular Reference */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '6px'
            }}>
              Circular Reference
            </label>
            <input
              value={form.circular}
              onChange={e => setForm({
                ...form, circular: e.target.value
              })}
              placeholder="e.g. RBI/2026/101"
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* Description */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '6px'
            }}>
              Description
            </label>
            <textarea
              value={form.description}
              onChange={e => setForm({
                ...form,
                description: e.target.value
              })}
              placeholder="Describe the task..."
              rows={3}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
                resize: 'vertical',
                fontFamily: 'inherit',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#1e40af',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '15px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            ➕ Create Task
          </button>
        </form>
      </div>
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────
export default function TaskManager() {
  const [tasks, setTasks]           = useState(INITIAL_TASKS)
  const [selected, setSelected]     = useState(null)
  const [showCreate, setShowCreate] = useState(false)

  // Move task between columns
  const handleStatusChange = (task, newStatus) => {
    setTasks(prev => {
      const updated = { ...prev }
      // Remove from all columns
      Object.keys(updated).forEach(col => {
        updated[col] = updated[col].filter(
          t => t.id !== task.id
        )
      })
      // Add to new column
      updated[newStatus] = [
        ...updated[newStatus],
        task
      ]
      return updated
    })
  }

  // Create new task
  const handleCreate = (newTask) => {
    setTasks(prev => ({
      ...prev,
      todo: [
        { ...newTask, priority: newTask.priority || 'Medium' },
        ...prev.todo
      ]
    }))
  }

  // Stats
  const totalTasks = Object.values(tasks)
    .flat().length
  const overdueTasks = Object.values(tasks)
    .flat()
    .filter(t => {
      const days = Math.ceil(
        (new Date(t.deadline) - new Date()) /
        (1000 * 60 * 60 * 24)
      )
      return days < 0
    }).length

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />

      <div style={{
        marginLeft: '240px',
        flex: 1,
        minHeight: '100vh',
        backgroundColor: '#f9fafb'
      }}>
        <Navbar title="Task Manager" />

        <div style={{ padding: '24px' }}>

          {/* Header Row */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px'
          }}>

            {/* Stats */}
            <div style={{
              display: 'flex',
              gap: '16px'
            }}>
              {[
                { label: 'Total Tasks',
                  value: totalTasks,
                  color: '#1e40af' },
                { label: 'To Do',
                  value: tasks.todo.length,
                  color: '#6b7280' },
                { label: 'In Progress',
                  value: tasks.inprogress.length,
                  color: '#d97706' },
                { label: 'Overdue',
                  value: overdueTasks,
                  color: '#dc2626' },
                { label: 'Done',
                  value: tasks.done.length,
                  color: '#16a34a' },
              ].map((s, i) => (
                <div key={i} style={{
                  backgroundColor: 'white',
                  borderRadius: '10px',
                  padding: '12px 16px',
                  border: '1px solid #e5e7eb',
                  textAlign: 'center',
                  minWidth: '80px'
                }}>
                  <p style={{
                    fontSize: '22px',
                    fontWeight: 'bold',
                    color: s.color,
                    margin: 0
                  }}>
                    {s.value}
                  </p>
                  <p style={{
                    fontSize: '11px',
                    color: '#6b7280',
                    margin: '2px 0 0 0'
                  }}>
                    {s.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Create Button */}
            <button
              onClick={() => setShowCreate(true)}
              style={{
                padding: '12px 20px',
                backgroundColor: '#1e40af',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              ➕ Create Task
            </button>
          </div>

          {/* Kanban Board */}
          <div style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(4, 1fr)',
            gap: '16px',
            alignItems: 'flex-start'
          }}>
            {COLUMNS.map(col => (
              <div key={col.key}>

                {/* Column Header */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '12px',
                  padding: '10px 14px',
                  backgroundColor: 'white',
                  borderRadius: '10px',
                  border: `2px solid ${col.color}30`
                }}>
                  <span style={{
                    fontSize: '13px',
                    fontWeight: '700',
                    color: col.color
                  }}>
                    {col.label}
                  </span>
                  <span style={{
                    backgroundColor: col.color + '20',
                    color: col.color,
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: '700'
                  }}>
                    {tasks[col.key].length}
                  </span>
                </div>

                {/* Tasks */}
                <div style={{
                  minHeight: '200px',
                  backgroundColor: '#f3f4f6',
                  borderRadius: '10px',
                  padding: '10px'
                }}>
                  {tasks[col.key].length === 0 ? (
                    <div style={{
                      textAlign: 'center',
                      padding: '30px 10px',
                      color: '#9ca3af',
                      fontSize: '13px'
                    }}>
                      No tasks here
                    </div>
                  ) : (
                    tasks[col.key].map(task => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onMove={handleStatusChange}
                        onSelect={setSelected}
                      />
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Task Detail Modal */}
      {selected && (
        <TaskModal
          task={selected}
          onClose={() => setSelected(null)}
          onStatusChange={handleStatusChange}
        />
      )}

      {/* Create Task Modal */}
      {showCreate && (
        <CreateTaskModal
          onClose={() => setShowCreate(false)}
          onCreate={handleCreate}
        />
      )}
    </div>
  )
}