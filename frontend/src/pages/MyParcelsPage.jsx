import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ParcelCard from '../components/ParcelCard'
import { usePageTitle } from '../hooks/usePageTitle'
import './Page.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'
const statuses = [
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
]

function MyParcelsPage() {
  usePageTitle('My parcels | SwiftParcel')
  const [parcels, setParcels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [cancelingId, setCancelingId] = useState('')
  const [cancelError, setCancelError] = useState('')
  const { token, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const controller = new AbortController()

    async function loadParcels() {
      setLoading(true)
      setError('')

      try {
        const response = await fetch(`${API_URL}/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        })

        if (response.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }

        const payload = await response.json()
        if (!response.ok) {
          throw new Error(payload.message || 'Unable to load your parcels.')
        }

        const result = payload.data ?? payload
        const parcelList = Array.isArray(result) ? result : result.parcels
        setParcels(Array.isArray(parcelList) ? parcelList : [])
      } catch {
        if (!controller.signal.aborted) {
          setError('Unable to load your parcels. Please try again.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadParcels()
    return () => controller.abort()
  }, [token, logout, navigate])

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter)

  async function handleCancel(trackingId) {
    const selectedParcel = parcels.find(
      (parcel) => parcel.trackingId === trackingId,
    )
    if (!selectedParcel) return

    setCancelError('')
    setCancelingId(trackingId)

    try {
      const response = await fetch(
        `${API_URL}/parcels/${selectedParcel._id}/cancel`,
        {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}` },
        },
      )

      if (response.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }

      const payload = await response.json()
      if (!response.ok) {
        throw new Error(payload.message || 'Unable to cancel this parcel.')
      }

      const result = payload.data ?? payload
      const updatedParcel = result.parcel ?? result
      setParcels((current) =>
        current.map((parcel) =>
          parcel._id === selectedParcel._id
            ? { ...parcel, ...updatedParcel }
            : parcel,
        ),
      )
    } catch (requestError) {
      setCancelError(requestError.message || 'Unable to cancel this parcel.')
    } finally {
      setCancelingId('')
    }
  }

  return (
    <main className="page-content">
      <div className="page-heading">
        <p className="eyebrow">Your deliveries</p>
        <h1>My parcels</h1>
        <p className="page-lead">
          Track each delivery and review its latest status.
        </p>
      </div>

      <div className="parcel-list-toolbar">
        <span>
          {loading
            ? 'Loading parcels…'
            : `${filteredParcels.length} parcel${filteredParcels.length === 1 ? '' : 's'}`}
        </span>
        <label className="filter-control">
          Filter by status
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All</option>
            {statuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </label>
      </div>

      {cancelError && (
        <p className="form-message form-message--error" role="alert">
          {cancelError}
        </p>
      )}

      {loading && <p className="list-state" role="status">Loading parcels…</p>}
      {!loading && error && (
        <p className="form-message form-message--error" role="alert">{error}</p>
      )}
      {!loading && !error && filteredParcels.length === 0 && (
        <div className="empty-state">
          <h2>{parcels.length === 0 ? 'No parcels yet' : 'No parcels match this filter'}</h2>
          <p>
            {parcels.length === 0
              ? 'Book a parcel and it will appear here.'
              : 'Choose another status to see more of your deliveries.'}
          </p>
        </div>
      )}
      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcel-list">
          {filteredParcels.map((parcel) => (
            <div className="parcel-list__item" key={parcel._id ?? parcel.trackingId}>
              {cancelingId === parcel.trackingId && (
                <p className="cancel-progress" role="status">Cancelling parcel…</p>
              )}
              <ParcelCard
                trackingId={parcel.trackingId}
                destinationCity={parcel.destinationCity}
                weightKg={parcel.weightKg}
                serviceType={parcel.serviceType}
                status={parcel.status}
                charge={parcel.charge}
                onCancel={handleCancel}
              />
            </div>
          ))}
        </div>
      )}
    </main>
  )
}

export default MyParcelsPage
