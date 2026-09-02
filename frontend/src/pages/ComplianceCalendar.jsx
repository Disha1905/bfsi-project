import { useState } from 'react'
import Sidebar from '../components/common/Sidebar'
import Navbar from '../components/common/Navbar'

// ── Compliance Events Data ────────────────────────────────────
const EVENTS = [
  {
    id: 1,
    title: 'KYC Audit Report Submission',
    date: '2026-09-05',
    type: 'Reporting',
    regulator: 'RBI',
    priority: 'Critical',
    status: 'Pending',
    description: 'Submit quarterly KYC audit report'
  },
  {
    id: 2,
    title: 'AML Compliance Certificate',
    date: '2026-09-08',
    type: 'Certification',
    regulator: 'RBI',
    priority: 'High',
    status: 'In Progress',
    description: 'Annual AML compliance certificate renewal'
  },
  {
    id: 3,
    title: 'SEBI Disclosure Deadline',
    date: '2026-09-10',
    type: 'Disclosure',
    regulator: 'SEBI',
    priority: 'High',
    status: 'Pending',
    description: 'Quarterly related party transaction disclosure'
  },
  {
    id: 4,
    title: 'Cybersecurity Audit',
    date: '2026-09-15',
    type: 'Audit',
    regulator: 'RBI',
    priority: 'Critical',
    status: 'Pending',
    description: 'Annual cybersecurity framework audit'
  },
  {
    id: 5,
    title: 'IRDAI Grievance Report',
    date: '2026-09-18',
    type: 'Reporting',
    regulator: 'IRDAI',
    priority: 'Medium',
    status: 'Not Started',
    description: 'Monthly grievance redressal report'
  },
  {
    id: 6,
    title: 'Board Risk Committee Meeting',
    date: '2026-09-20',
    type: 'Meeting',
    regulator: 'Internal',
    priority: 'High',
    status: 'Scheduled',
    description: 'Quarterly board risk committee review'
  },
  {
    id: 7,
    title: 'AMFI Expense Ratio Filing',
    date: '2026-09-22',
    type: 'Filing',
    regulator: 'AMFI',
    priority: 'Medium',
    status: 'Not Started',
    description: 'Monthly expense ratio filing with AMFI'
  },
  {
    id: 8,
    title: 'Annual Compliance Report',
    date: '2026-09-30',
    type: 'Reporting',
    regulator: 'SEBI',
    priority: 'Critical',
    status: 'Not Started',
    description: 'Annual compliance report submission to SEBI'
  },
  {
    id: 9,
    title: 'RBI Monetary Policy Review',
    date: '2026-09-25',
    type: 'Review',
    regulator: 'RBI',
    priority: 'Low',
    status: 'Scheduled',
    description: 'Review impact of monetary policy changes'
  },
  {
    id: 10,
    title: 'Staff Compliance Training',
    date: '2026-09-12',
    type: 'Training',
    regulator: 'Internal',
    priority: 'Medium',
    status: 'Scheduled',
    description: 'Quarterly compliance training for all staff'
  },
]

// ── Helper Functions ──────────────────────────────────────────
const MONTHS = [
  'January', 'February', 'March', 'April',
  'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December'
]

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed',
              'Thu', 'Fri', 'Sat']

const getPriorityColor = (priority) => {
  const colors = {
    Critical: '#7c3aed',
    High:     '#dc2626',
    Medium:   '#d97706',
    Low:      '#16a34a',
  }
  return colors[priority] || '#6b7280'
}

const getStatusColor = (status) => {
  const colors = {
    'Pending':     '#d97706',
    'In Progress': '#1e40af',
    'Not Started': '#6b7280',
    'Scheduled':   '#16a34a',
    'Completed':   '#16a34a',
    'Overdue':     '#dc2626',
  }
  return colors[status] || '#6b7280'
}

const getDaysLeft = (dateStr) => {
  const days = Math.ceil(
    (new Date(dateStr) - new Date()) /
    (1000 * 60 * 60 * 24)
  )
  return days
}

// ── Priority Badge ────────────────────────────────────────────
function PriorityBadge({ priority }) {
  const color = getPriorityColor(priority)
  return (
    <span style={{
      backgroundColor: color + '15',
      color,
      padding: '2px 8px',
      borderRadius: '20px',
      fontSize: '10px',
      fontWeight: '700',
      border: `1px solid ${color}30`
    }}>
      {priority}
    </span>
  )
}

// ── Event Detail Modal ────────────────────────────────────────
function EventModal({ event, onClose }) {
  if (!event) return null
  const daysLeft = getDaysLeft(event.date)
  const color = getPriorityColor(event.priority)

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
              <PriorityBadge
                priority={event.priority}
              />
              <span style={{
                backgroundColor:
                  getStatusColor(event.status) + '15',
                color: getStatusColor(event.status),
                padding: '2px 8px',
                borderRadius: '20px',
                fontSize: '10px',
                fontWeight: '700'
              }}>
                {event.status}
              </span>
            </div>
            <h2 style={{
              fontSize: '17px',
              fontWeight: '700',
              color: '#1f2937',
              margin: 0,
              lineHeight: '1.4'
            }}>
              {event.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '22px',
              cursor: 'pointer',
              color: '#6b7280'
            }}
          >
            ✕
          </button>
        </div>

        {/* Days Left Banner */}
        <div style={{
          backgroundColor: daysLeft <= 3
            ? '#fef2f2'
            : daysLeft <= 7
            ? '#fff7ed'
            : '#f0fdf4',
          borderRadius: '10px',
          padding: '14px',
          marginBottom: '20px',
          textAlign: 'center',
          border: `1px solid ${
            daysLeft <= 3
            ? '#fecaca'
            : daysLeft <= 7
            ? '#fed7aa'
            : '#bbf7d0'
          }`
        }}>
          <p style={{
            fontSize: '28px',
            fontWeight: 'bold',
            color: daysLeft <= 3
              ? '#dc2626'
              : daysLeft <= 7
              ? '#d97706'
              : '#16a34a',
            margin: 0
          }}>
            {daysLeft < 0
              ? `${Math.abs(daysLeft)} days OVERDUE`
              : daysLeft === 0
              ? 'DUE TODAY!'
              : `${daysLeft} days remaining`
            }
          </p>
          <p style={{
            fontSize: '13px',
            color: '#6b7280',
            margin: '4px 0 0 0'
          }}>
            Deadline: {event.date}
          </p>
        </div>

        {/* Details */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '10px',
          marginBottom: '20px'
        }}>
          {[
            { label: 'Type',
              value: event.type },
            { label: 'Regulator',
              value: event.regulator },
            { label: 'Deadline',
              value: event.date },
            { label: 'Priority',
              value: event.priority },
          ].map((item, i) => (
            <div key={i} style={{
              backgroundColor: '#f9fafb',
              padding: '10px 14px',
              borderRadius: '8px'
            }}>
              <p style={{
                fontSize: '11px',
                color: '#6b7280',
                margin: '0 0 3px 0',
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
          borderRadius: '8px',
          padding: '14px',
          marginBottom: '20px',
          border: '1px solid #bfdbfe'
        }}>
          <p style={{
            fontSize: '12px',
            fontWeight: '600',
            color: '#1e40af',
            margin: '0 0 6px 0'
          }}>
            📝 Description
          </p>
          <p style={{
            fontSize: '14px',
            color: '#1f2937',
            margin: 0,
            lineHeight: '1.5'
          }}>
            {event.description}
          </p>
        </div>

        {/* Actions */}
        <div style={{
          display: 'flex',
          gap: '10px'
        }}>
          <button style={{
            flex: 1,
            padding: '10px',
            backgroundColor: '#1e40af',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: '600',
            cursor: 'pointer'
          }}>
            ✅ Create Task
          </button>
          <button style={{
            flex: 1,
            padding: '10px',
            backgroundColor: '#f0fdf4',
            color: '#16a34a',
            border: '1px solid #bbf7d0',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: '600',
            cursor: 'pointer'
          }}>
            🔔 Set Reminder
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Calendar Grid ─────────────────────────────────────────────
function CalendarGrid({
  year, month, events, onEventClick
}) {
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(
    year, month + 1, 0
  ).getDate()
  const today = new Date()

  const getEventsForDay = (day) => {
    const dateStr = `${year}-${
      String(month + 1).padStart(2, '0')
    }-${String(day).padStart(2, '0')}`
    return events.filter(e => e.date === dateStr)
  }

  const cells = []
  // Empty cells before first day
  for (let i = 0; i < firstDay; i++) {
    cells.push(null)
  }
  // Day cells
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(d)
  }

  return (
    <div>
      {/* Day Headers */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        gap: '4px',
        marginBottom: '8px'
      }}>
        {DAYS.map(day => (
          <div key={day} style={{
            textAlign: 'center',
            fontSize: '12px',
            fontWeight: '700',
            color: '#6b7280',
            padding: '8px 0'
          }}>
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Cells */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        gap: '4px'
      }}>
        {cells.map((day, i) => {
          if (!day) {
            return (
              <div key={`empty-${i}`}
                style={{ height: '90px' }}
              />
            )
          }

          const dayEvents = getEventsForDay(day)
          const isToday =
            today.getDate() === day &&
            today.getMonth() === month &&
            today.getFullYear() === year

          return (
            <div
              key={day}
              style={{
                minHeight: '90px',
                backgroundColor: isToday
                  ? '#eff6ff'
                  : 'white',
                borderRadius: '8px',
                padding: '6px',
                border: isToday
                  ? '2px solid #1e40af'
                  : '1px solid #e5e7eb',
                cursor: dayEvents.length > 0
                  ? 'pointer'
                  : 'default'
              }}
            >
              {/* Day Number */}
              <div style={{
                fontSize: '13px',
                fontWeight: isToday ? '800' : '500',
                color: isToday
                  ? '#1e40af'
                  : '#374151',
                marginBottom: '4px',
                width: '22px',
                height: '22px',
                borderRadius: '50%',
                backgroundColor: isToday
                  ? '#1e40af'
                  : 'transparent',
                color: isToday
                  ? 'white'
                  : '#374151',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {day}
              </div>

              {/* Events */}
              {dayEvents.slice(0, 2).map((e, ei) => (
                <div
                  key={ei}
                  onClick={() => onEventClick(e)}
                  style={{
                    backgroundColor:
                      getPriorityColor(
                        e.priority
                      ) + '20',
                    color: getPriorityColor(
                      e.priority
                    ),
                    borderLeft: `3px solid ${
                      getPriorityColor(e.priority)
                    }`,
                    padding: '2px 5px',
                    borderRadius: '3px',
                    fontSize: '10px',
                    fontWeight: '600',
                    marginBottom: '2px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    cursor: 'pointer'
                  }}
                >
                  {e.title}
                </div>
              ))}
              {dayEvents.length > 2 && (
                <div style={{
                  fontSize: '10px',
                  color: '#6b7280',
                  fontWeight: '600'
                }}>
                  +{dayEvents.length - 2} more
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────
export default function ComplianceCalendar() {
  const today = new Date()
  const [month, setMonth] = useState(
    today.getMonth()
  )
  const [year, setYear]   = useState(
    today.getFullYear()
  )
  const [selected, setSelected] = useState(null)
  const [view, setView]         = useState('calendar')

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11)
      setYear(y => y - 1)
    } else {
      setMonth(m => m - 1)
    }
  }

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0)
      setYear(y => y + 1)
    } else {
      setMonth(m => m + 1)
    }
  }

  // Sort events by date
  const sortedEvents = [...EVENTS].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  )

  // Upcoming events (next 30 days)
  const upcoming = sortedEvents.filter(e => {
    const days = getDaysLeft(e.date)
    return days >= 0 && days <= 30
  })

  const stats = {
    total:    EVENTS.length,
    critical: EVENTS.filter(
      e => e.priority === 'Critical'
    ).length,
    thisWeek: EVENTS.filter(e => {
      const days = getDaysLeft(e.date)
      return days >= 0 && days <= 7
    }).length,
    overdue: EVENTS.filter(e =>
      getDaysLeft(e.date) < 0
    ).length,
  }

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />

      <div style={{
        marginLeft: '240px',
        flex: 1,
        minHeight: '100vh',
        backgroundColor: '#f9fafb'
      }}>
        <Navbar title="Compliance Calendar" />

        <div style={{ padding: '24px' }}>

          {/* Stats Row */}
          <div style={{
            display: 'flex',
            gap: '16px',
            marginBottom: '24px',
            flexWrap: 'wrap'
          }}>
            {[
              { label: 'Total Events',
                value: stats.total,
                icon: '📅',
                color: '#1e40af',
                bg: '#eff6ff' },
              { label: 'This Week',
                value: stats.thisWeek,
                icon: '⚡',
                color: '#d97706',
                bg: '#fffbeb' },
              { label: 'Critical',
                value: stats.critical,
                icon: '🚨',
                color: '#7c3aed',
                bg: '#faf5ff' },
              { label: 'Overdue',
                value: stats.overdue,
                icon: '❌',
                color: '#dc2626',
                bg: '#fef2f2' },
            ].map((s, i) => (
              <div key={i} style={{
                flex: 1,
                minWidth: '140px',
                backgroundColor: s.bg,
                borderRadius: '12px',
                padding: '16px 20px',
                border: '1px solid #e5e7eb',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <span style={{
                  fontSize: '28px'
                }}>
                  {s.icon}
                </span>
                <div>
                  <p style={{
                    fontSize: '26px',
                    fontWeight: 'bold',
                    color: s.color,
                    margin: 0
                  }}>
                    {s.value}
                  </p>
                  <p style={{
                    fontSize: '12px',
                    color: '#6b7280',
                    margin: 0
                  }}>
                    {s.label}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* View Toggle */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <div style={{
              display: 'flex',
              gap: '4px',
              backgroundColor: 'white',
              padding: '4px',
              borderRadius: '10px',
              border: '1px solid #e5e7eb'
            }}>
              {[
                { key: 'calendar', label: '📅 Calendar' },
                { key: 'list',     label: '📋 List View' },
              ].map(v => (
                <button
                  key={v.key}
                  onClick={() => setView(v.key)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor:
                      view === v.key
                      ? '#1e40af'
                      : 'transparent',
                    color:
                      view === v.key
                      ? 'white'
                      : '#6b7280',
                    fontSize: '13px',
                    fontWeight:
                      view === v.key
                      ? '600' : '400',
                    cursor: 'pointer'
                  }}
                >
                  {v.label}
                </button>
              ))}
            </div>

            {/* Export Button */}
            <button style={{
              padding: '8px 16px',
              backgroundColor: 'white',
              color: '#374151',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer'
            }}>
              📥 Export ICS
            </button>
          </div>

          {/* CALENDAR VIEW */}
          {view === 'calendar' && (
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '24px',
              border: '1px solid #e5e7eb'
            }}>

              {/* Month Navigation */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px'
              }}>
                <button
                  onClick={prevMonth}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#f3f4f6',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '16px',
                    cursor: 'pointer'
                  }}
                >
                  ← Prev
                </button>

                <h2 style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#1f2937',
                  margin: 0
                }}>
                  {MONTHS[month]} {year}
                </h2>

                <button
                  onClick={nextMonth}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#f3f4f6',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '16px',
                    cursor: 'pointer'
                  }}
                >
                  Next →
                </button>
              </div>

              {/* Color Legend */}
              <div style={{
                display: 'flex',
                gap: '16px',
                marginBottom: '16px',
                flexWrap: 'wrap'
              }}>
                {[
                  { color: '#7c3aed',
                    label: 'Critical' },
                  { color: '#dc2626',
                    label: 'High' },
                  { color: '#d97706',
                    label: 'Medium' },
                  { color: '#16a34a',
                    label: 'Low' },
                ].map((l, i) => (
                  <div key={i} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}>
                    <div style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '2px',
                      backgroundColor: l.color
                    }} />
                    <span style={{
                      fontSize: '12px',
                      color: '#6b7280'
                    }}>
                      {l.label}
                    </span>
                  </div>
                ))}
              </div>

              <CalendarGrid
                year={year}
                month={month}
                events={EVENTS}
                onEventClick={setSelected}
              />
            </div>
          )}

          {/* LIST VIEW */}
          {view === 'list' && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px'
            }}>

              {/* Upcoming Events */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '20px',
                border: '1px solid #e5e7eb'
              }}>
                <h3 style={{
                  fontSize: '15px',
                  fontWeight: '600',
                  color: '#1f2937',
                  margin: '0 0 16px 0'
                }}>
                  ⚡ Upcoming (Next 30 Days)
                </h3>
                {upcoming.map((e, i) => {
                  const days = getDaysLeft(e.date)
                  const color =
                    getPriorityColor(e.priority)
                  return (
                    <div
                      key={i}
                      onClick={() => setSelected(e)}
                      style={{
                        display: 'flex',
                        gap: '12px',
                        padding: '12px',
                        borderRadius: '8px',
                        marginBottom: '8px',
                        cursor: 'pointer',
                        border: '1px solid #f3f4f6',
                        backgroundColor: '#fafafa'
                      }}
                      onMouseEnter={e => {
                        e.currentTarget
                          .style.backgroundColor =
                          '#f3f4f6'
                      }}
                      onMouseLeave={e => {
                        e.currentTarget
                          .style.backgroundColor =
                          '#fafafa'
                      }}
                    >
                      {/* Date Box */}
                      <div style={{
                        backgroundColor:
                          color + '20',
                        borderRadius: '8px',
                        padding: '8px',
                        textAlign: 'center',
                        minWidth: '48px'
                      }}>
                        <p style={{
                          fontSize: '18px',
                          fontWeight: 'bold',
                          color,
                          margin: 0
                        }}>
                          {e.date.split('-')[2]}
                        </p>
                        <p style={{
                          fontSize: '10px',
                          color,
                          margin: 0
                        }}>
                          {MONTHS[
                            parseInt(
                              e.date.split('-')[1]
                            ) - 1
                          ].slice(0, 3)}
                        </p>
                      </div>

                      {/* Event Info */}
                      <div style={{ flex: 1 }}>
                        <p style={{
                          fontSize: '13px',
                          fontWeight: '600',
                          color: '#1f2937',
                          margin: '0 0 4px 0'
                        }}>
                          {e.title}
                        </p>
                        <div style={{
                          display: 'flex',
                          gap: '8px',
                          alignItems: 'center'
                        }}>
                          <span style={{
                            fontSize: '11px',
                            color: '#6b7280'
                          }}>
                            {e.regulator}
                          </span>
                          <PriorityBadge
                            priority={e.priority}
                          />
                        </div>
                      </div>

                      {/* Days Left */}
                      <div style={{
                        textAlign: 'right'
                      }}>
                        <p style={{
                          fontSize: '16px',
                          fontWeight: 'bold',
                          color: days <= 3
                            ? '#dc2626'
                            : days <= 7
                            ? '#d97706'
                            : '#16a34a',
                          margin: 0
                        }}>
                          {days}d
                        </p>
                        <p style={{
                          fontSize: '10px',
                          color: '#6b7280',
                          margin: 0
                        }}>
                          left
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* All Events by Priority */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '20px',
                border: '1px solid #e5e7eb'
              }}>
                <h3 style={{
                  fontSize: '15px',
                  fontWeight: '600',
                  color: '#1f2937',
                  margin: '0 0 16px 0'
                }}>
                  🎯 All Events by Priority
                </h3>

                {['Critical', 'High',
                  'Medium', 'Low'].map(priority => {
                  const events = EVENTS.filter(
                    e => e.priority === priority
                  )
                  if (events.length === 0)
                    return null
                  const color =
                    getPriorityColor(priority)

                  return (
                    <div
                      key={priority}
                      style={{ marginBottom: '16px' }}
                    >
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginBottom: '8px'
                      }}>
                        <div style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: color
                        }} />
                        <span style={{
                          fontSize: '13px',
                          fontWeight: '700',
                          color
                        }}>
                          {priority} ({events.length})
                        </span>
                      </div>

                      {events.map((e, i) => (
                        <div
                          key={i}
                          onClick={() =>
                            setSelected(e)
                          }
                          style={{
                            padding: '8px 12px',
                            backgroundColor:
                              color + '08',
                            borderLeft:
                              `3px solid ${color}`,
                            borderRadius: '0 6px 6px 0',
                            marginBottom: '4px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            color: '#374151',
                            display: 'flex',
                            justifyContent:
                              'space-between'
                          }}
                        >
                          <span
                            style={{
                              fontWeight: '500'
                            }}
                          >
                            {e.title}
                          </span>
                          <span style={{
                            color: '#6b7280',
                            fontSize: '11px'
                          }}>
                            {e.date}
                          </span>
                        </div>
                      ))}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Event Detail Modal */}
      {selected && (
        <EventModal
          event={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}