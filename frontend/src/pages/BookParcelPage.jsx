import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [submitting, setSubmitting] = useState(false);
  const [bookedTrackingId, setBookedTrackingId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!API_BASE_URL) {
      return;
    }

    let isCancelled = false;

    async function loadHubs() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/hubs`);
        if (!response.ok) {
          return;
        }

        const data = await response.json();
        const hubList = Array.isArray(data?.hubs) ? data.hubs : [];

        if (!isCancelled && hubList.length > 0) {
          setHubs(hubList);
          const firstOperational = hubList.find((hub) => hub.isOperational);
          setOriginHubId((firstOperational || hubList[0])._id);
        }
      } catch {
        // Keep manual input fallback if hubs endpoint is unreachable
      }
    }

    loadHubs();

    return () => {
      isCancelled = true;
    };
  }, []);

  // Derive estimated charge directly during render (no separate state)
  const parsedWeight = parseFloat(weightKg);
  const isValidWeight = !Number.isNaN(parsedWeight) && parsedWeight > 0;
  const baseCharge = isValidWeight ? 50 + 20 * parsedWeight : 0;
  const rawCharge = serviceType === 'express' ? baseCharge * 1.5 : baseCharge;
  const estimatedCharge = isValidWeight ? Math.round(rawCharge) : 0;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBookedTrackingId('');

    if (!originHubId.trim() || !destinationCity.trim() || !isValidWeight) {
      setError('Please select an origin hub, enter destination city, and enter a valid weight.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId: originHubId.trim(),
          destinationCity: destinationCity.trim(),
          weightKg: parsedWeight,
          serviceType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message =
          data?.message ||
          data?.error ||
          (Array.isArray(data?.errors) ? data.errors.join(', ') : '') ||
          'Failed to book parcel. Please check your details and try again.';
        throw new Error(message);
      }

      const returnedTrackingId =
        data?.trackingId || data?.parcel?.trackingId || data?.data?.trackingId;

      if (!returnedTrackingId) {
        throw new Error('Parcel booked, but trackingId was missing in response.');
      }

      setBookedTrackingId(returnedTrackingId);
      setDestinationCity('');
      setWeightKg('');
      setServiceType('standard');
    } catch (err) {
      if (err instanceof TypeError && err.message === 'Failed to fetch') {
        setError(
          `Cannot reach backend server at ${API_BASE_URL || 'configured API URL'}. Please make sure the backend server is running.`
        );
      } else {
        setError(err.message || 'Unable to book parcel. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Book a Parcel</h1>
        <p>
          Enter shipment details below to calculate your courier charge and book
          a pickup.
        </p>
      </div>

      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        {bookedTrackingId && (
          <div className="alert alert-success">
            Parcel booked successfully! Your Tracking ID:{' '}
            <strong>{bookedTrackingId}</strong>
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="origin-hub-id">Origin Hub</label>
              {hubs.length > 0 ? (
                <select
                  id="origin-hub-id"
                  value={originHubId}
                  onChange={(e) => setOriginHubId(e.target.value)}
                >
                  {hubs.map((hub) => (
                    <option key={hub._id} value={hub._id}>
                      {hub.name} — {hub.city} ({hub.pincode})
                      {!hub.isOperational ? ' [Not Operational]' : ''}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="origin-hub-id"
                  type="text"
                  placeholder="Select or paste valid Hub MongoDB ID"
                  value={originHubId}
                  onChange={(e) => setOriginHubId(e.target.value)}
                />
              )}
            </div>

            <div className="form-group">
              <label htmlFor="destination-city">Destination City</label>
              <input
                id="destination-city"
                type="text"
                placeholder="e.g. Bengaluru"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
              />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="weight-kg">Weight (kg)</label>
              <input
                id="weight-kg"
                type="number"
                step="0.1"
                min="0.1"
                placeholder="e.g. 2.5"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Service Type</label>
              <div className="radio-group">
                <label className="radio-option">
                  <input
                    type="radio"
                    name="serviceType"
                    value="standard"
                    checked={serviceType === 'standard'}
                    onChange={(e) => setServiceType(e.target.value)}
                  />
                  Standard
                </label>

                <label className="radio-option">
                  <input
                    type="radio"
                    name="serviceType"
                    value="express"
                    checked={serviceType === 'express'}
                    onChange={(e) => setServiceType(e.target.value)}
                  />
                  Express (1.5x)
                </label>
              </div>
            </div>
          </div>

          <div className="estimate-banner">
            <div>
              <div className="estimate-amount">
                Estimated charge: ₹{estimatedCharge}
              </div>
              <div className="estimate-note">
                Formula: ₹50 base + ₹20/kg (
                {serviceType === 'express'
                  ? '1.5x express rate'
                  : 'standard rate'}
                ), rounded to nearest rupee.
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
