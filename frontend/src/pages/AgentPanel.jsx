import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { usePageTitle } from '../hooks/usePageTitle'
import './Page.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'
const nextStatus = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
}

function collectionFrom(payload, key) {
  const result = payload.data ?? payload
  return Array.isArray(result) ? result : result[key] ?? []
}

function AgentPanel() {
  const [parcels, setParcels] = useState([])
  const [hubs, setHubs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [busyKey, setBusyKey] = useState('')
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  usePageTitle('Agent dashboard | SwiftParcel')

  const totalParcels = parcels.length
  const activeParcels = parcels.filter((parcel) =>
    ['booked', 'in-transit', 'out-for-delivery'].includes(parcel.status),
  ).length
  const outForDelivery = parcels.filter(
    (parcel) => parcel.status === 'out-for-delivery',
  ).length
  const deliveredParcels = parcels.filter(
    (parcel) => parcel.status === 'delivered',
  ).length
  const cancelledParcels = parcels.filter(
    (parcel) => parcel.status === 'cancelled',
  ).length

  useEffect(() => {
    const controller = new AbortController()

    async function loadAgentData() {
      setLoading(true)
      setError('')

      try {
        const headers = { Authorization: `Bearer ${token}` }
        const [parcelResponse, hubResponse] = await Promise.all([
          fetch(`${API_URL}/parcels`, { headers, signal: controller.signal }),
          fetch(`${API_URL}/hubs`, { headers, signal: controller.signal }),
        ])

        if (parcelResponse.status === 401 || hubResponse.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }

        const [parcelPayload, hubPayload] = await Promise.all([
          parcelResponse.json(),
          hubResponse.json(),
        ])
        if (!parcelResponse.ok || !hubResponse.ok) {
          throw new Error(
            parcelPayload.message ||
              hubPayload.message ||
              'Unable to load agent tools.',
          )
        }

        setParcels(collectionFrom(parcelPayload, 'parcels'))
        setHubs(collectionFrom(hubPayload, 'hubs'))
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(requestError.message || 'Unable to load agent tools.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadAgentData()
    return () => controller.abort()
  }, [token, logout, navigate])

  async function handleStatusUpdate(parcel) {
    const status = nextStatus[parcel.status]
    if (!status) return

    setBusyKey(parcel._id)
    setError('')
    setActionMessage('')

    try {
      const response = await fetch(
        `${API_URL}/parcels/${parcel._id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        },
      )

      if (response.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }

      const payload = await response.json()
      if (!response.ok) {
        throw new Error(payload.message || 'Unable to update parcel status.')
      }

      const result = payload.data ?? payload
      const updatedParcel = result.parcel ?? result
      setParcels((current) =>
        current.map((item) =>
          item._id === parcel._id ? { ...item, ...updatedParcel } : item,
        ),
      )
      setActionMessage(`${parcel.trackingId} moved to ${status}.`)
    } catch (requestError) {
      setError(requestError.message || 'Unable to update parcel status.')
    } finally {
      setBusyKey('')
    }
  }

  async function handleHubToggle(hub) {
    setBusyKey(hub._id)
    setError('')
    setActionMessage('')

    try {
      const response = await fetch(`${API_URL}/hubs/${hub._id}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }

      const payload = await response.json()
      if (!response.ok) {
        throw new Error(payload.message || 'Unable to update this hub.')
      }

      const result = payload.data ?? payload
      const updatedHub = result.hub ?? result
      setHubs((current) =>
        current.map((item) =>
          item._id === hub._id ? { ...item, ...updatedHub } : item,
        ),
      )
      setActionMessage(
        `${hub.name} is now ${updatedHub.isOperational ? 'operational' : 'paused'}.`,
      )
    } catch (requestError) {
      setError(requestError.message || 'Unable to update this hub.')
    } finally {
      setBusyKey('')
    }
  }

  return (
    <main className="page-content">
      <div className="page-heading">
        <p className="eyebrow">Delivery operations</p>
        <h1>Agent panel</h1>
        <p className="page-lead">
          Advance parcel statuses in order and manage hub availability.
        </p>
      </div>

      {error && <p className="form-message form-message--error" role="alert">{error}</p>}
      {actionMessage && (
        <p className="form-message form-message--success" role="status">
          {actionMessage}
        </p>
      )}
      {loading && <p className="list-state" role="status">Loading agent tools…</p>}

      {!loading && (
        <>
          <section className="analytics-section" aria-labelledby="analytics-title">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Live snapshot</p>
                <h2 id="analytics-title">Parcel analytics</h2>
              </div>
              <span className="section-count">Based on the current parcel queue</span>
            </div>
            <div className="analytics-grid">
              <article className="analytics-card analytics-card--navy">
                <span>Total parcels</span>
                <strong>{totalParcels}</strong>
                <small>All recorded bookings</small>
              </article>
              <article className="analytics-card analytics-card--teal">
                <span>Active parcels</span>
                <strong>{activeParcels}</strong>
                <small>Booked or moving through delivery</small>
              </article>
              <article className="analytics-card analytics-card--violet">
                <span>Out for delivery</span>
                <strong>{outForDelivery}</strong>
                <small>At the final delivery stage</small>
              </article>
              <article className="analytics-card analytics-card--green">
                <span>Delivered</span>
                <strong>{deliveredParcels}</strong>
                <small>Completed successfully</small>
              </article>
              <article className="analytics-card analytics-card--amber">
                <span>Cancelled</span>
                <strong>{cancelledParcels}</strong>
                <small>Bookings stopped before delivery</small>
              </article>
            </div>
          </section>

          <section className="agent-section" aria-labelledby="parcel-queue-title">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Status updates</p>
                <h2 id="parcel-queue-title">Parcel queue</h2>
              </div>
              <span className="section-count">{parcels.length} total</span>
            </div>

            {parcels.length === 0 ? (
              <div className="empty-state">
                <h2>No parcels to process</h2>
                <p>New customer bookings will appear here.</p>
              </div>
            ) : (
              <div className="agent-list">
                {parcels.map((parcel) => {
                  const targetStatus = nextStatus[parcel.status]
                  return (
                    <article className="agent-row" key={parcel._id}>
                      <div className="agent-row__info">
                        <span className="parcel-card__eyebrow">{parcel.trackingId}</span>
                        <strong>{parcel.destinationCity}</strong>
                        <span className="agent-row__meta">
                          {parcel.originHubId?.name || 'Origin hub'} · {parcel.status}
                        </span>
                      </div>
                      <button
                        className="secondary-button"
                        type="button"
                        disabled={!targetStatus || Boolean(busyKey)}
                        onClick={() => handleStatusUpdate(parcel)}
                      >
                        {busyKey === parcel._id
                          ? 'Updating…'
                          : targetStatus
                            ? `Move to ${targetStatus}`
                            : 'No further update'}
                      </button>
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          <section className="agent-section" aria-labelledby="hub-management-title">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Hub operations</p>
                <h2 id="hub-management-title">Hub management</h2>
              </div>
              <span className="section-count">{hubs.length} total</span>
            </div>
            <div className="agent-list">
              {hubs.map((hub) => (
                <article className="agent-row" key={hub._id}>
                  <div className="agent-row__info">
                    <strong>{hub.name}</strong>
                    <span className="agent-row__meta">
                      {hub.city} · {hub.pincode} · {hub.isOperational ? 'Operational' : 'Paused'}
                    </span>
                  </div>
                  <button
                    className="secondary-button"
                    type="button"
                    disabled={Boolean(busyKey)}
                    onClick={() => handleHubToggle(hub)}
                  >
                    {busyKey === hub._id
                      ? 'Updating…'
                      : hub.isOperational
                        ? 'Pause hub'
                        : 'Activate hub'}
                  </button>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  )
}

export default AgentPanel
