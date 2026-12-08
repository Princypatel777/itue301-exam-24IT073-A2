import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let isCancelled = false;

    async function fetchMyParcels() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/parcels/my`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          if (!isCancelled) {
            logout();
            navigate('/', { replace: true });
          }
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to load parcels');
        }

        const data = await response.json();
        const parcelList = Array.isArray(data)
          ? data
          : Array.isArray(data?.parcels)
            ? data.parcels
            : Array.isArray(data?.data)
              ? data.data
              : [];

        if (!isCancelled) {
          setParcels(parcelList);
        }
      } catch {
        if (!isCancelled) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    fetchMyParcels();

    return () => {
      isCancelled = true;
    };
  }, [token, logout, navigate]);

  async function handleCancelParcel(parcelId) {
    setActionError('');

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/parcels/${parcelId}/cancel`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data?.message || data?.error || 'Unable to cancel parcel.'
        );
      }

      const updatedParcel = data?.parcel || data?.data || data;

      setParcels((prevParcels) =>
        prevParcels.map((parcel) =>
          parcel._id === parcelId
            ? {
                ...parcel,
                ...updatedParcel,
                status: updatedParcel?.status || 'cancelled',
              }
            : parcel
        )
      );
    } catch (err) {
      setActionError(err.message || 'Unable to cancel parcel.');
    }
  }

  // Filter already-fetched parcels without triggering another API call
  const filteredParcels =
    selectedStatus === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === selectedStatus);

  return (
    <section>
      <div className="page-header page-header-row">
        <div>
          <h1>My Parcels</h1>
          <p>Track your active bookings, delivery status, and shipment charges.</p>
        </div>

        <div className="filter-control">
          <label htmlFor="status-filter">Filter by Status</label>
          <select
            id="status-filter"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            {STATUS_OPTIONS.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionError && <div className="alert alert-error">{actionError}</div>}

      {loading ? (
        <div className="card loading-state">Loading your parcels...</div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : parcels.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
          </div>
          <h2>No Parcels Found</h2>
          <p>
            You do not have any parcel bookings yet. Start by creating a new
            courier booking.
          </p>
          <Link to="/book" className="btn btn-primary">
            Book a Parcel
          </Link>
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="empty-state">
          <h2>No Matching Parcels</h2>
          <p>No parcels match the &ldquo;{selectedStatus}&rdquo; status.</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setSelectedStatus('All')}
          >
            Show All Parcels
          </button>
        </div>
      ) : (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={() => handleCancelParcel(parcel._id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
