export default function AgentPanel() {
  return (
    <section>
      <div className="page-header">
        <h1>Agent Dashboard</h1>
        <p>Manage assigned courier shipments and update delivery milestones.</p>
      </div>

      <div className="card">
        <div className="agent-placeholder">
          <h2>Parcel Status Updates</h2>
          <p>
            Placeholder for parcel status management. Agents advance shipments
            strictly along the forward delivery workflow:
          </p>

          <div className="status-flow-pills" aria-label="Parcel status workflow">
            <span
              className="badge"
              style={{ backgroundColor: '#dbeafe', color: '#1d4ed8', border: '1px solid #bfdbfe' }}
            >
              booked
            </span>
            <span className="status-arrow">→</span>
            <span
              className="badge"
              style={{ backgroundColor: '#ffedd5', color: '#c2410c', border: '1px solid #fed7aa' }}
            >
              in-transit
            </span>
            <span className="status-arrow">→</span>
            <span
              className="badge"
              style={{ backgroundColor: '#f3e8ff', color: '#7e22ce', border: '1px solid #e9d5ff' }}
            >
              out-for-delivery
            </span>
            <span className="status-arrow">→</span>
            <span
              className="badge"
              style={{ backgroundColor: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0' }}
            >
              delivered
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
