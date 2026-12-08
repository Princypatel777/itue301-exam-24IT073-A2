const STATUS_COLOR_MAP = {
  booked: {
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    border: '1px solid #bfdbfe',
  },
  'in-transit': {
    backgroundColor: '#ffedd5',
    color: '#c2410c',
    border: '1px solid #fed7aa',
  },
  'out-for-delivery': {
    backgroundColor: '#f3e8ff',
    color: '#7e22ce',
    border: '1px solid #e9d5ff',
  },
  delivered: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
    border: '1px solid #bbf7d0',
  },
  cancelled: {
    backgroundColor: '#f1f5f9',
    color: '#475569',
    border: '1px solid #cbd5e1',
  },
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;
  const isExpress = serviceType?.toLowerCase() === 'express';

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="parcel-detail-label">Tracking ID</span>
          <h3 className="parcel-tracking-id">{trackingId}</h3>
        </div>

        <div className="parcel-badges">
          {isExpress && <span className="badge badge-express">EXPRESS</span>}
          <span className="badge" style={statusStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-details">
        <div>
          <span className="parcel-detail-label">Destination City</span>
          <span className="parcel-detail-value">{destinationCity}</span>
        </div>

        <div>
          <span className="parcel-detail-label">Weight</span>
          <span className="parcel-detail-value">{weightKg} kg</span>
        </div>

        <div>
          <span className="parcel-detail-label">Service Type</span>
          <span className="parcel-detail-value" style={{ textTransform: 'capitalize' }}>
            {serviceType}
          </span>
        </div>

        <div>
          <span className="parcel-detail-label">Charge</span>
          <span className="parcel-detail-value">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-footer">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel && onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
