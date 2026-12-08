import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { usePageTitle } from '../hooks/usePageTitle'
import './Page.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'

function BookParcelPage() {
  usePageTitle('Book a parcel | SwiftParcel')
  const [hubs, setHubs] = useState([])
  const [loadingHubs, setLoadingHubs] = useState(true)
  const [hubError, setHubError] = useState('')
  const [reloadHubs, setReloadHubs] = useState(0)
  const [originHubId, setOriginHubId] = useState('')
  const [destinationCity, setDestinationCity] = useState('')
  const [weightKg, setWeightKg] = useState('1')
  const [serviceType, setServiceType] = useState('standard')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [trackingId, setTrackingId] = useState('')
  const { token, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const controller = new AbortController()

    async function loadHubs() {
      setLoadingHubs(true)
      setHubError('')

      try {
        const response = await fetch(`${API_URL}/hubs`, {
          signal: controller.signal,
        })
        const payload = await response.json()
        if (!response.ok) {
          throw new Error(payload.message || 'Unable to load origin hubs.')
        }

        const result = payload.data ?? payload
        const hubList = Array.isArray(result) ? result : result.hubs
        setHubs(Array.isArray(hubList) ? hubList : [])
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setHubError(requestError.message || 'Unable to load origin hubs.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingHubs(false)
        }
      }
    }

    loadHubs()
    return () => controller.abort()
  }, [reloadHubs])

  const numericWeight = Number(weightKg)
  const estimatedCharge =
    Number.isFinite(numericWeight) && numericWeight >= 0.1 && numericWeight <= 30
      ? Math.round(
          (50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1),
        )
      : null
  const operationalHubs = hubs.filter((hub) => hub.isOperational)

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitError('')
    setTrackingId('')
    setSubmitting(true)

    try {
      const response = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType,
        }),
      })
      const payload = await response.json()

      if (response.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }
      if (!response.ok) {
        throw new Error(payload.message || 'Unable to book this parcel.')
      }

      const result = payload.data ?? payload
      const parcel = result.parcel ?? result
      if (!parcel.trackingId) {
        throw new Error('The server response did not include a tracking ID.')
      }
      setTrackingId(parcel.trackingId)
    } catch (requestError) {
      setSubmitError(requestError.message || 'Unable to connect to SwiftParcel.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="page-content">
      <div className="page-heading">
        <p className="eyebrow">New delivery</p>
        <h1>Book a parcel</h1>
        <p className="page-lead">
          Choose an origin hub and delivery service. Your final charge is
          calculated by the server when you book.
        </p>
      </div>

      <div className="booking-layout">
        <form className="form-panel booking-form" onSubmit={handleSubmit}>
          {submitError && (
            <p className="form-message form-message--error" role="alert">
              {submitError}
            </p>
          )}
          {trackingId && (
            <div className="form-message form-message--success" role="status">
              Parcel booked. Your tracking ID is <strong>{trackingId}</strong>.
              <Link to="/my-parcels"> View my parcels</Link>
            </div>
          )}

          <label className="field-group">
            Origin hub
            <select
              value={originHubId}
              onChange={(event) => setOriginHubId(event.target.value)}
              required
              disabled={loadingHubs || operationalHubs.length === 0}
            >
              <option value="">
                {loadingHubs ? 'Loading hubs…' : 'Select an operational hub'}
              </option>
              {operationalHubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} · {hub.city} ({hub.pincode})
                </option>
              ))}
            </select>
            {hubError && (
              <span className="field-error" role="alert">{hubError}</span>
            )}
            {!loadingHubs && !hubError && operationalHubs.length === 0 && (
              <span className="field-hint">No operational hubs are available.</span>
            )}
          </label>

          {hubError && (
            <button
              className="text-button"
              type="button"
              onClick={() => setReloadHubs((current) => current + 1)}
            >
              Retry loading hubs
            </button>
          )}

          <label className="field-group">
            Destination city
            <input
              type="text"
              value={destinationCity}
              onChange={(event) => setDestinationCity(event.target.value)}
              placeholder="e.g. Ahmedabad"
              autoComplete="address-level2"
              required
            />
          </label>

          <div className="field-row">
            <label className="field-group">
              Weight (kg)
              <input
                type="number"
                min="0.1"
                max="30"
                step="0.1"
                value={weightKg}
                onChange={(event) => setWeightKg(event.target.value)}
                required
              />
            </label>
            <label className="field-group">
              Service type
              <select
                value={serviceType}
                onChange={(event) => setServiceType(event.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="express">Express</option>
              </select>
            </label>
          </div>

          <div className="charge-summary" aria-live="polite">
            <span>Estimated charge</span>
            <strong>
              {estimatedCharge === null ? 'Enter 0.1–30 kg' : `₹${estimatedCharge}`}
            </strong>
          </div>
          <button
            className="primary-button"
            type="submit"
            disabled={submitting || loadingHubs || operationalHubs.length === 0}
          >
            {submitting ? 'Booking parcel…' : 'Book parcel'}
          </button>
        </form>

        <aside className="booking-note">
          <span className="note-icon" aria-hidden="true">₹</span>
          <h2>Simple, transparent pricing</h2>
          <p>Standard: ₹50 + ₹20 per kg.</p>
          <p>Express: standard charge × 1.5.</p>
          <p className="field-hint">
            The estimate updates from your form values. The API recalculates the
            charge before saving the parcel.
          </p>
        </aside>
      </div>
    </main>
  )
}

export default BookParcelPage
