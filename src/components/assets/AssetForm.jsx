import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../../api/axiosConfig';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiSave } from 'react-icons/fi';

const AssetForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(id ? true : false);
  
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    category: 'Electronics',
    location: '',
    condition: 'Good',
    description: '',
    serialNumber: '',
    model: '',
    purchaseDate: '',
    warrantyExpiry: '',
  });

  useEffect(() => {
    if (id) {
      fetchAsset();
    }
  }, [id]);

  const fetchAsset = async () => {
    try {
      const response = await api.get(`/assets/${id}`);
      const asset = response.data.data;
      setFormData({
        code: asset.code || '',
        name: asset.name || '',
        category: asset.category || 'Electronics',
        location: asset.location || '',
        condition: asset.condition || 'Good',
        description: asset.description || '',
        serialNumber: asset.serialNumber || '',
        model: asset.model || '',
        purchaseDate: asset.purchaseDate ? asset.purchaseDate.split('T')[0] : '',
        warrantyExpiry: asset.warrantyExpiry ? asset.warrantyExpiry.split('T')[0] : '',
      });
    } catch (error) {
      toast.error('Failed to fetch asset');
      navigate('/assets');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (id) {
        await api.put(`/assets/${id}`, formData);
        toast.success('Asset updated successfully! 🎉');
      } else {
        await api.post('/assets', formData);
        toast.success('Asset created successfully! 🎉');
      }
      navigate('/assets');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="container-responsive py-4 sm:py-6 lg:py-8 animate-fadeIn max-w-3xl mx-auto">
      {/* Header - Responsive */}
      <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
        <Link 
          to="/assets" 
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <FiArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            {id ? 'Edit Asset' : 'Add New Asset'}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            {id ? 'Update asset information' : 'Create a new asset'}
          </p>
        </div>
      </div>

      {/* Form - Responsive */}
      <form onSubmit={handleSubmit} className="card">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {/* Code */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Asset Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="code"
              className="input-field uppercase"
              placeholder="e.g., PRJ-001"
              value={formData.code}
              onChange={handleChange}
              required
              disabled={!!id}
            />
            <p className="text-[10px] sm:text-xs text-gray-400 mt-1">Unique code (auto-generated in edit mode)</p>
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Asset Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              className="input-field"
              placeholder="e.g., Classroom Projector"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              name="category"
              className="input-field"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="Electronics">Electronics</option>
              <option value="Furniture">Furniture</option>
              <option value="Machinery">Machinery</option>
              <option value="Vehicle">Vehicle</option>
              <option value="Infrastructure">Infrastructure</option>
              <option value="Medical">Medical</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Location <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="location"
              className="input-field"
              placeholder="e.g., Room 201, Building A"
              value={formData.location}
              onChange={handleChange}
              required
            />
          </div>

          {/* Condition */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
            <select
              name="condition"
              className="input-field"
              value={formData.condition}
              onChange={handleChange}
            >
              <option value="Excellent">Excellent</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
              <option value="Poor">Poor</option>
            </select>
          </div>

          {/* Model */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
            <input
              type="text"
              name="model"
              className="input-field"
              placeholder="e.g., Epson EB-2155W"
              value={formData.model}
              onChange={handleChange}
            />
          </div>

          {/* Serial Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Serial Number</label>
            <input
              type="text"
              name="serialNumber"
              className="input-field"
              placeholder="e.g., SN-123456"
              value={formData.serialNumber}
              onChange={handleChange}
            />
          </div>

          {/* Purchase Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Purchase Date</label>
            <input
              type="date"
              name="purchaseDate"
              className="input-field"
              value={formData.purchaseDate}
              onChange={handleChange}
            />
          </div>

          {/* Warranty Expiry */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Warranty Expiry</label>
            <input
              type="date"
              name="warrantyExpiry"
              className="input-field"
              value={formData.warrantyExpiry}
              onChange={handleChange}
            />
          </div>

          {/* Description - Full Width */}
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              name="description"
              className="input-field"
              rows="3"
              placeholder="Enter asset description, specifications, etc."
              value={formData.description}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Buttons - Responsive */}
        <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-4 border-t border-gray-100">
          <button
            type="submit"
            className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto"
            disabled={loading}
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <FiSave size={18} />
            )}
            {id ? 'Update Asset' : 'Create Asset'}
          </button>
          <Link to="/assets" className="btn-secondary text-center w-full sm:w-auto">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
};

export default AssetForm;