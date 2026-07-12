import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axiosConfig';
import { FiAlertTriangle, FiCheckCircle, FiClock, FiMapPin, FiBox } from 'react-icons/fi';

const PublicAsset = () => {
  const { code } = useParams();
  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAsset();
  }, [code]);

  const fetchAsset = async () => {
    try {
      const response = await api.get(`/assets/public/${code}`);
      setAsset(response.data.data);
    } catch (error) {
      setError('Asset not found or has been retired');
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

  const getStatusIcon = (status) => {
    const icons = {
      'Operational': <FiCheckCircle className="text-green-600" />,
      'Issue Reported': <FiAlertTriangle className="text-yellow-600" />,
      'Under Inspection': <FiClock className="text-blue-600" />,
      'Under Maintenance': <FiClock className="text-orange-600" />,
      'Out of Service': <FiAlertTriangle className="text-red-600" />,
      'Retired': <FiBox className="text-gray-600" />,
    };
    return icons[status] || <FiBox className="text-gray-600" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="text-6xl mb-4">🔍</div>
          <h1 className="text-2xl font-bold text-gray-800">Asset Not Found</h1>
          <p className="text-gray-500 mt-2">{error}</p>
          <p className="text-sm text-gray-400 mt-4">The QR code may be invalid or the asset has been retired.</p>
        </div>
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="text-6xl mb-4">❓</div>
          <h1 className="text-2xl font-bold text-gray-800">No Data</h1>
          <p className="text-gray-500 mt-2">No asset information available.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-blue-50 rounded-xl">
              <FiBox className="text-blue-600 text-2xl" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{asset.asset?.name}</h1>
              <p className="text-gray-500 font-mono">{asset.asset?.code}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className={`badge ${getStatusColor(asset.asset?.status)} capitalize text-sm flex items-center gap-2`}>
              {getStatusIcon(asset.asset?.status)} {asset.asset?.status}
            </span>
            <span className="badge badge-gray">{asset.asset?.category}</span>
            <span className="badge badge-gray">{asset.asset?.condition}</span>
          </div>

          <div className="mt-4 flex items-center gap-2 text-gray-600">
            <FiMapPin className="text-gray-400" />
            <span>{asset.asset?.location || 'Location not specified'}</span>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow p-5">
            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Asset Information</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Category</span>
                <span className="font-medium">{asset.asset?.category || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Condition</span>
                <span className="font-medium">{asset.asset?.condition || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Location</span>
                <span className="font-medium">{asset.asset?.location || 'N/A'}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-5">
            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Maintenance</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Last Service</span>
                <span className="font-medium">
                  {asset.asset?.lastServiceDate ? new Date(asset.asset.lastServiceDate).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Next Service</span>
                <span className="font-medium">
                  {asset.asset?.nextServiceDate ? new Date(asset.asset.nextServiceDate).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Added</span>
                <span className="font-medium">
                  {asset.asset?.createdAt ? new Date(asset.asset.createdAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        {asset.asset?.description && (
          <div className="bg-white rounded-xl shadow p-5 mb-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Description</h3>
            <p className="text-gray-700">{asset.asset.description}</p>
          </div>
        )}

        {/* Recent Issues */}
        {asset.issues && asset.issues.length > 0 && (
          <div className="bg-white rounded-xl shadow p-5 mb-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Recent Issues</h3>
            <div className="space-y-2">
              {asset.issues.slice(0, 5).map((issue) => (
                <div key={issue.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="font-medium text-gray-800 text-sm">{issue.title}</p>
                    <p className="text-xs text-gray-500">#{issue.number}</p>
                  </div>
                  <span className={`badge ${issue.status === 'Resolved' ? 'badge-success' : 'badge-gray'} capitalize text-xs`}>
                    {issue.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="bg-white rounded-xl shadow p-6 text-center">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Report an Issue</h3>
          <p className="text-gray-500 text-sm mb-4">
            Found a problem with this asset? Let us know.
          </p>
          <Link
            to={`/issues/new?assetId=${asset.asset?._id}`}
            className="btn-primary inline-flex items-center gap-2"
          >
            <FiAlertTriangle /> Report Issue
          </Link>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-400 mt-8">
          <p>MaintainIQ - Asset Management Platform</p>
          <p className="mt-1">QR Code: {asset.asset?.code}</p>
        </div>
      </div>
    </div>
  );
};

export default PublicAsset;