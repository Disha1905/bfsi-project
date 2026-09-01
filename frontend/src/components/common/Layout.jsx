export default function Navbar({ title }) {
  return (
    <div style={{
      height: '60px',
      backgroundColor: 'white',
      borderBottom: '1px solid #e5e7eb',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      position: 'sticky',
      top: 0,
      zIndex: 50
    }}>

      {/* Page Title */}
      <h2 style={{
        fontSize: '18px',
        fontWeight: '600',
        color: '#1f2937',
        margin: 0
      }}>
        {title}
      </h2>

      {/* Right Side */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '16px'
      }}>

        {/* Notification Bell */}
        <button style={{
          background: 'none',
          border: 'none',
          fontSize: '20px',
          cursor: 'pointer',
          position: 'relative'
        }}>
          🔔
          <span style={{
            position: 'absolute',
            top: '-4px',
            right: '-4px',
            backgroundColor: '#dc2626',
            color: 'white',
            borderRadius: '50%',
            width: '16px',
            height: '16px',
            fontSize: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            3
          </span>
        </button>

        {/* Date */}
        <span style={{
          fontSize: '13px',
          color: '#6b7280'
        }}>
          {new Date().toLocaleDateString('en-IN', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          })}
        </span>

      </div>
    </div>
  )
}