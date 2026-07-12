import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosConfig';
import { FiPlus, FiSearch, FiEdit2, FiEye } from 'react-icons/fi';

const AssetList = () => {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    try {
      const response = await api.get('/assets');
      setAssets(response.data.data || []);
    } catch (error) {
      console.error('Error fetching assets:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'Operational': 'bg-green-100 text-green-700',
      'Issue Reported': 'bg-yellow-100 text-yellow-700',
      'Under Inspection': 'bg-blue-100 text-blue-700',
      'Under Maintenance': 'bg-orange-100 text-orange-700',
      'Out of Service': 'bg-red-100 text-red-700',
      'Retired': 'bg-gray-100 text-gray-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const filteredAssets = assets.filter(asset => {
    const matchSearch = asset.name?.toLowerCase().includes(search.toLowerCase()) ||
                        asset.code?.toLowerCase().includes(search.toLowerCase()) ||
                        asset.location?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus ? asset.status === filterStatus : true;
    return matchSearch && matchStatus;
  });

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Assets</h1>
          <p className="text-gray-500 text-sm">Manage all your assets</p>
        </div>
        <Link 
          to="/assets/new" 
          className="btn-primary flex items-center gap-2 text-sm"
        >
          <FiPlus size={18} /> Add Asset
        </Link>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search assets by name, code or location..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">All Status</option>
          <option value="Operational">Operational</option>
          <option value="Issue Reported">Issue Reported</option>
          <option value="Under Inspection">Under Inspection</option>
          <option value="Under Maintenance">Under Maintenance</option>
          <option value="Out of Service">Out of Service</option>
          <option value="Retired">Retired</option>
        </select>
      </div>

      {/* Assets Grid */}
      {filteredAssets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAssets.map((asset) => (
            <div key={asset._id} className="card hover:shadow-xl transition-all duration-300">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg text-gray-900 truncate">{asset.name}</h3>
                  <p className="text-sm text-gray-500">Code: <span className="font-mono">{asset.code}</span></p>
                  <p className="text-sm text-gray-500">📍 {asset.location || 'N/A'}</p>
                </div>
                <div className="flex gap-1">
                  <Link 
                    to={`/assets/${asset._id}`}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="View Details"
                  >
                    <FiEye size={16} />
                  </Link>
                  <Link 
                    to={`/assets/${asset._id}/edit`}
                    className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    title="Edit Asset"
                  >
                    <FiEdit2 size={16} />
                  </Link>
                </div>
              </div>
              
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className={`badge ${getStatusColor(asset.status)} capitalize`}>
                  {asset.status}
                </span>
                <span className="badge badge-gray text-xs">
                  {asset.category || 'Uncategorized'}
                </span>
                {asset.assignedTechnician && (
                  <span className="text-xs text-gray-500">
                    👤 {asset.assignedTechnician.name}
                  </span>
                )}
              </div>

              <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between text-xs text-gray-400">
                <span>Created: {new Date(asset.createdAt).toLocaleDateString()}</span>
                <span>Last Updated: {new Date(asset.updatedAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-xl shadow-sm">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-xl font-semibold text-gray-700">No assets found</h3>
          <p className="text-gray-500 mt-2">Add your first asset to get started</p>
          <Link to="/assets/new" className="btn-primary inline-flex items-center gap-2 mt-4">
            <FiPlus size={18} /> Add Asset
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="mt-6 flex gap-6 text-sm text-gray-500">
        <span>Total: <strong className="text-gray-700">{assets.length}</strong></span>
        <span>Showing: <strong className="text-gray-700">{filteredAssets.length}</strong></span>
      </div>
    </div>
  );
};

export default AssetList;