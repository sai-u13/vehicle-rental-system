import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle, XCircle, Trash2, RefreshCw, AlertCircle, MapPin, Filter } from 'lucide-react';

const AdminVehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');
  const [actionId, setActionId] = useState(null);

  useEffect(() => { fetchVehicles(); }, [filter]);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      setError('');
      const url = filter ? `/api/admin/vehicles?approvalStatus=${filter}` : '/api/admin/vehicles';
      const res = await axios.get(url);
      if (res.data.success) setVehicles(res.data.data);
    } catch (err) {
      setError('Failed to load vehicles.');
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (id, action) => {
    try {
      setActionId(id);
      await axios.put(`/api/admin/vehicles/${id}/${action}`);
      fetchVehicles();
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed.');
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this vehicle listing?')) return;
    try {
      setActionId(id);
      await axios.delete(`/api/admin/vehicles/${id}`);
      fetchVehicles();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
    } finally {
      setActionId(null);
    }
  };

  const statusBadge = (status) => {
    const cls = {
      Approved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400',
      Pending: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
      Rejected: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400'
    };
    return <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${cls[status]}`}>{status}</span>;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Manage All Vehicles</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Approve, reject or remove vehicle listings from the platform.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex space-x-2 mb-6">
        {['', 'Pending', 'Approved', 'Rejected'].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${filter === f ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-800 hover:border-indigo-400'}`}>
            {f || 'All Vehicles'}
          </button>
        ))}
      </div>

      {error && (
        <div className="flex items-center space-x-2 p-4 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 rounded-xl border border-red-100 mb-6 text-sm">
          <AlertCircle className="h-4 w-4 flex-shrink-0" /><span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20"><RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" /></div>
      ) : vehicles.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-gray-200 dark:border-gray-800 rounded-3xl p-8">
          <p className="text-gray-500 dark:text-gray-400">No vehicles found for this filter.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 dark:bg-gray-950 text-gray-400 text-xxs font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-4 px-5">Vehicle</th>
                  <th className="py-4 px-5">Owner</th>
                  <th className="py-4 px-5">Location</th>
                  <th className="py-4 px-5">Price</th>
                  <th className="py-4 px-5">Status</th>
                  <th className="py-4 px-5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-850 text-sm">
                {vehicles.map((v) => (
                  <tr key={v._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-950/20">
                    <td className="py-4 px-5">
                      <div className="flex items-center space-x-3">
                        <img src={v.image || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=200&q=70'} alt={v.name}
                          className="h-10 w-14 object-cover rounded-lg bg-gray-100" />
                        <div>
                          <p className="font-bold text-gray-900 dark:text-white text-sm">{v.name}</p>
                          <p className="text-3xs text-gray-400">{v.vehicleNumber} · {v.type}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      <p className="text-xs font-medium text-gray-700 dark:text-gray-300">{v.owner?.name}</p>
                      <p className="text-3xs text-gray-400">{v.owner?.email}</p>
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center space-x-1 text-xs text-gray-600 dark:text-gray-400">
                        <MapPin className="h-3 w-3 text-indigo-500 flex-shrink-0" />
                        <span>{v.city}, {v.state}</span>
                      </div>
                      {v.pickupLocation && <p className="text-3xs text-gray-400 mt-0.5 pl-4">📍 {v.pickupLocation}</p>}
                    </td>
                    <td className="py-4 px-5 font-extrabold text-indigo-600 dark:text-indigo-400 text-sm">
                      ₹{v.pricePerDay.toLocaleString('en-IN')}/day
                    </td>
                    <td className="py-4 px-5">{statusBadge(v.approvalStatus)}</td>
                    <td className="py-4 px-5">
                      <div className="flex items-center justify-center space-x-2">
                        {v.approvalStatus === 'Pending' && (
                          <>
                            <button onClick={() => handleApproval(v._id, 'approve')} disabled={actionId === v._id}
                              className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 transition-all disabled:opacity-50" title="Approve">
                              <CheckCircle className="h-4 w-4" />
                            </button>
                            <button onClick={() => handleApproval(v._id, 'reject')} disabled={actionId === v._id}
                              className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-950/30 text-red-600 dark:text-red-400 transition-all disabled:opacity-50" title="Reject">
                              <XCircle className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        {v.approvalStatus === 'Rejected' && (
                          <button onClick={() => handleApproval(v._id, 'approve')} disabled={actionId === v._id}
                            className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-xxs font-bold transition-all disabled:opacity-50">
                            Re-Approve
                          </button>
                        )}
                        <button onClick={() => handleDelete(v._id)} disabled={actionId === v._id}
                          className="p-1.5 rounded-lg bg-gray-100 hover:bg-red-50 dark:bg-gray-800 dark:hover:bg-red-950/30 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 transition-all disabled:opacity-50" title="Delete">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminVehicles;
