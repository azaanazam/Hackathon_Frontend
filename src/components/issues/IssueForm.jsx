import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link, useLocation } from 'react-router-dom';
import api from '../../api/axiosConfig';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiSend, FiCpu } from 'react-icons/fi';

const IssueForm = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  
  const queryParams = new URLSearchParams(location.search);
  const assetIdFromQuery = queryParams.get('assetId');

  const [formData, setFormData] = useState({
    assetId: assetIdFromQuery || '',
    title: '',
    description: '',
    priority: 'Medium',
    category: 'Other',
    reporterName: '',
    reporterEmail: '',
    reporterPhone: '',
    useAI: true,
  });

  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [assets, setAssets] = useState([]);

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    try {
      const response = await api.get('/assets?limit=100');
      setAssets(response.data.data || []);
    } catch (error) {
      console.error('Error fetching assets:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleAITriage = async () => {
    if (!formData.description || formData.description.length < 10) {
      toast.error('Please provide a detailed description (at least 10 characters)');
      return;
    }

    setAiLoading(true);
    try {
      const response = await api.post('/ai/triage', {
        complaint: formData.description,
        assetId: formData.assetId || undefined,
      });
      const suggestions = response.data.data;
      setAiSuggestions(suggestions);
      
      // Auto-fill form with AI suggestions
      setFormData(prev => ({
        ...prev,
        title: suggestions.title || prev.title,
        category: suggestions.category || prev.category,
        priority: suggestions.priority || prev.priority,
      }));
      
      toast.success('AI suggestions generated! 🎯');
    } catch (error) {
      toast.error('AI service unavailable. Please try again later.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...formData,
        reportedBy: {
          name: formData.reporterName || 'Anonymous',
          email: formData.reporterEmail || '',
          phone: formData.reporterPhone || '',
        },
        useAI: formData.useAI,
      };
      delete payload.reporterName;
      delete payload.reporterEmail;
      delete payload.reporterPhone;

      await api.post('/issues', payload);
      toast.success('Issue reported successfully! 🎉');
      navigate('/issues');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to report issue');
    } finally {
      setLoading(false);
    }
  };

  const applyAISuggestion = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link to="/issues" className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
          <FiArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Report Issue</h1>
          <p className="text-gray-500 text-sm">Submit a maintenance issue</p>
        </div>
      </div>

      {/* AI Triage Button */}
      <div className="card mb-6 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiCpu className="text-blue-600 text-xl" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">AI Issue Triage</h3>
              <p className="text-sm text-gray-600">Let AI analyze your complaint and suggest details</p>
            </div>
          </div>
          <button
            onClick={handleAITriage}
            disabled={aiLoading || !formData.description}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            {aiLoading ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <FiCpu size={16} />
            )}
            {aiLoading ? 'Analyzing...' : 'Get AI Suggestions'}
          </button>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="card">
        <div className="space-y-4">
          {/* Asset Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Asset <span className="text-red-500">*</span>
            </label>
            <select
              name="assetId"
              className="input-field"
              value={formData.assetId}
              onChange={handleChange}
              required
            >
              <option value="">Select an asset</option>
              {assets.map(asset => (
                <option key={asset._id} value={asset._id}>
                  {asset.name} ({asset.code}) - {asset.location}
                </option>
              ))}
            </select>
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Issue Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="title"
              className="input-field"
              placeholder="Brief title of the issue"
              value={formData.title}
              onChange={handleChange}
              required
            />
            {aiSuggestions?.title && aiSuggestions.title !== formData.title && (
              <button
                type="button"
                onClick={() => applyAISuggestion('title', aiSuggestions.title)}
                className="text-xs text-blue-600 hover:underline mt-1"
              >
                ✨ Use AI suggestion: "{aiSuggestions.title}"
              </button>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              name="description"
              className="input-field"
              rows="4"
              placeholder="Describe the issue in detail..."
              value={formData.description}
              onChange={handleChange}
              required
            />
            {aiSuggestions?.possibleCauses && (
              <div className="mt-2 p-3 bg-gray-50 rounded-lg text-sm">
                <p className="font-medium text-gray-700">🤖 AI Analysis:</p>
                <p className="text-gray-600 mt-1"><strong>Possible Causes:</strong> {aiSuggestions.possibleCauses.join(', ')}</p>
                <p className="text-gray-600"><strong>Initial Checks:</strong> {aiSuggestions.initialChecks.join(', ')}</p>
                {aiSuggestions.safetyWarning && (
                  <p className="text-red-600 mt-1">⚠️ {aiSuggestions.safetyWarning}</p>
                )}
              </div>
            )}
          </div>

          {/* Priority & Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Priority <span className="text-red-500">*</span>
              </label>
              <select
                name="priority"
                className="input-field"
                value={formData.priority}
                onChange={handleChange}
                required
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
              {aiSuggestions?.priority && aiSuggestions.priority !== formData.priority && (
                <button
                  type="button"
                  onClick={() => applyAISuggestion('priority', aiSuggestions.priority)}
                  className="text-xs text-blue-600 hover:underline mt-1"
                >
                  ✨ Use AI suggestion: {aiSuggestions.priority}
                </button>
              )}
            </div>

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
                <option value="Electrical">Electrical</option>
                <option value="Mechanical">Mechanical</option>
                <option value="Software">Software</option>
                <option value="Hardware">Hardware</option>
                <option value="Structural">Structural</option>
                <option value="Other">Other</option>
              </select>
              {aiSuggestions?.category && aiSuggestions.category !== formData.category && (
                <button
                  type="button"
                  onClick={() => applyAISuggestion('category', aiSuggestions.category)}
                  className="text-xs text-blue-600 hover:underline mt-1"
                >
                  ✨ Use AI suggestion: {aiSuggestions.category}
                </button>
              )}
            </div>
          </div>

          {/* Reporter Info */}
          <div className="border-t border-gray-200 pt-4">
            <h3 className="font-medium text-gray-700 mb-3">Reporter Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  name="reporterName"
                  className="input-field"
                  placeholder="Your name"
                  value={formData.reporterName}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  name="reporterEmail"
                  className="input-field"
                  placeholder="your@email.com"
                  value={formData.reporterEmail}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="text"
                  name="reporterPhone"
                  className="input-field"
                  placeholder="Phone number"
                  value={formData.reporterPhone}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Use AI Checkbox */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="useAI"
              checked={formData.useAI}
              onChange={handleChange}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label className="text-sm text-gray-700">Use AI for issue analysis</label>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button
              type="submit"
              className="btn-primary flex items-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <FiSend size={18} />
              )}
              {loading ? 'Submitting...' : 'Report Issue'}
            </button>
            <Link to="/issues" className="btn-secondary">
              Cancel
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
};

export default IssueForm;