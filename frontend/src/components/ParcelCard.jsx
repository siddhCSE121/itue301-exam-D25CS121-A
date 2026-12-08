import './ParcelCard.css'

const statusColors = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'gray',
}

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusColor = statusColors[status] ?? 'gray'

  return (
    <article className="parcel-card">
      <div className="parcel-card__top">
        <div>
          <p className="parcel-card__eyebrow">Tracking ID</p>
          <h2>{trackingId}</h2>
        </div>
        <span className={`status-badge status-badge--${statusColor}`}>
          {status}
        </span>
      </div>

      <dl className="parcel-card__details">
        <div>
          <dt>Destination</dt>
          <dd>{destinationCity}</dd>
        </div>
        <div>
          <dt>Weight</dt>
          <dd>{weightKg} kg</dd>
        </div>
        <div>
          <dt>Service</dt>
          <dd>
            {serviceType}
            {serviceType === 'express' && (
              <span className="express-tag">EXPRESS</span>
            )}
          </dd>
        </div>
        <div>
          <dt>Charge</dt>
          <dd>₹{charge}</dd>
        </div>
      </dl>

      {status === 'booked' && (
        <button
          className="parcel-card__cancel"
          type="button"
          aria-label={`Cancel parcel ${trackingId}`}
          onClick={() => onCancel(trackingId)}
        >
          Cancel
        </button>
      )}
    </article>
  )
}

export default ParcelCard
