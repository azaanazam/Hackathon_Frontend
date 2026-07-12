import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/axiosConfig';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiEdit2, FiTrash2, FiCopy, FiDownload } from 'react-icons/fi';
import QRCode from 'react-qr-code';

const AssetDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    fetchAsset();
  }, [id]);

  const fetchAsset = async () => {
    try {
      const response = await api.get(`/assets/${id}`);
      setAsset(response.data.data);
    } catch (error) {
      toast.error('Asset not found');
      navigate('/assets');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to retire this asset?')) return;
    
    try {
      await api.delete(`/assets/${id}`);
      toast.success('Asset retired successfully');
      navigate('/assets');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to retire asset');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'Operational': 'badge-success',
      'Issue Reported': 'badge-warning',
      'Under Inspection': 'badge-info',
      'Under Maintenance': 'badge-warning',
      'Out of Service': 'badge-danger',
      'Retired': 'badge-gray',
    };
    return colors[status] || 'badge-gray';
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-500">Asset not found</p>
        <Link to="/assets" className="btn-primary inline-block mt-4">Back to Assets</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-fadeIn">
      {/* Back Button */}
      <Link 
        to="/assets" 
        className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 transition-colors"
      >
        <FiArrowLeft /> Back to Assets
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{asset.name}</h1>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span className="text-sm text-gray-500 font-mono">{asset.code}</span>
            <span className={`badge ${getStatusColor(asset.status)} capitalize`}>{asset.status}</span>
            <span className="badge badge-gray">{asset.condition}</span>
          </div>
          <p className="text-sm text-gray-500 mt-1">📍 {asset.location || 'No location set'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {/* QR CODE BUTTON */}
          <button
            onClick={() => setShowQR(!showQR)}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <span className="text-lg">📱</span> QR Code
          </button>
          <Link 
            to={`/assets/${id}/edit`}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            <FiEdit2 /> Edit
          </Link>
          <button
            onClick={handleDelete}
            className="btn-danger flex items-center gap-2 text-sm"
          >
            <FiTrash2 /> Retire
          </button>
        </div>
      </div>

      {/* QR CODE MODAL */}
      {showQR && (
        <div className="mb-6 p-6 bg-white rounded-xl shadow-md border border-gray-200 text-center animate-fadeIn">
          <h3 className="font-semibold text-gray-700 mb-4">QR Code for {asset.name}</h3>
          <div className="flex flex-col items-center">
            <div className="bg-white p-4 rounded-lg border border-gray-200 inline-block">
              <QRCode 
                value={asset.publicUrl || `http://localhost:5173/public/asset/${asset.code}`} 
                size={200} 
              />
            </div>
            <div className="flex flex-wrap gap-3 mt-4">
              <button
                onClick={() => copyToClipboard(asset.publicUrl || `http://localhost:5173/public/asset/${asset.code}`)}
                className="btn-secondary text-sm flex items-center gap-1"
              >
                <FiCopy /> Copy Link
              </button>
              <a
                href={asset.publicUrl || `http://localhost:5173/public/asset/${asset.code}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-sm flex items-center gap-1"
              >
                Open Public Page
              </a>
            </div>
          </div>
          <button
            onClick={() => setShowQR(false)}
            className="mt-4 text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            Close
          </button>
        </div>
      )}

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-700 border-b pb-2">Asset Information</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Category</span>
              <span className="text-sm font-medium">{asset.category || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Model</span>
              <span className="text-sm font-medium">{asset.model || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Serial Number</span>
              <span className="text-sm font-medium">{asset.serialNumber || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Purchase Date</span>
              <span className="text-sm font-medium">
                {asset.purchaseDate ? new Date(asset.purchaseDate).toLocaleDateString() : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Warranty Expiry</span>
              <span className="text-sm font-medium">
                {asset.warrantyExpiry ? new Date(asset.warrantyExpiry).toLocaleDateString() : 'N/A'}
              </span>
            </div>
          </div>
        </div>

        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-700 border-b pb-2">Maintenance</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Assigned Technician</span>
              <span className="text-sm font-medium">
                {asset.assignedTechnician?.name || 'Not assigned'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Last Service</span>
              <span className="text-sm font-medium">
                {asset.lastServiceDate ? new Date(asset.lastServiceDate).toLocaleDateString() : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Next Service</span>
              <span className="text-sm font-medium">
                {asset.nextServiceDate ? new Date(asset.nextServiceDate).toLocaleDateString() : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Created</span>
              <span className="text-sm font-medium">
                {new Date(asset.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {asset.description && (
        <div className="card mt-6">
          <h2 className="font-semibold text-gray-700 border-b pb-2 mb-4">Description</h2>
          <p className="text-gray-600 whitespace-pre-wrap">{asset.description}</p>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to={`/issues/new?assetId=${id}`} className="btn-primary text-sm flex items-center gap-1">
          Report Issue
        </Link>
        <button 
          onClick={() => {
            const data = JSON.stringify(asset, null, 2);
            copyToClipboard(data);
          }}
          className="btn-secondary text-sm flex items-center gap-1"
        >
          <FiDownload /> Export Data
        </button>
      </div>
    </div>
  );
};

export default AssetDetail;