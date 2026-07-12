import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/axiosConfig';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiEdit2, FiCheckCircle, FiRefreshCw, FiUser, FiCalendar, FiClock } from 'react-icons/fi';

const IssueDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [maintenanceData, setMaintenanceData] = useState({
    actions: '',
    parts: '',
    cost: 0,
    hours: 0,
    inspectionNotes: '',
  });

  useEffect(() => {
    fetchIssue();
  }, [id]);

  const fetchIssue = async () => {
    try {
      const response = await api.get(`/issues/${id}`);
      setIssue(response.data.data);
      if (response.data.data.maintenance) {
        setMaintenanceData({
          actions: response.data.data.maintenance.actions || '',
          parts: response.data.data.maintenance.parts || '',
          cost: response.data.data.maintenance.cost || 0,
          hours: response.data.data.maintenance.hours || 0,
          inspectionNotes: response.data.data.maintenance.inspectionNotes || '',
        });
      }
    } catch (error) {
      toast.error('Issue not found');
      navigate('/issues');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'Reported': 'badge-warning',
      'Assigned': 'badge-info',
      'Inspection Started': 'badge-info',
      'Maintenance In Progress': 'badge-warning',
      'Waiting for Parts': 'badge-warning',
      'Resolved': 'badge-success',
      'Closed': 'badge-gray',
      'Reopened': 'badge-danger',
    };
    return colors[status] || 'badge-gray';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'Low': 'badge-gray',
      'Medium': 'badge-info',
      'High': 'badge-warning',
      'Critical': 'badge-danger',
    };
    return colors[priority] || 'badge-gray';
  };

  const handleStatusUpdate = async (newStatus) => {
    if (newStatus === 'Resolved' && !statusNote) {
      toast.error('Please provide maintenance notes before resolving');
      return;
    }

    setUpdating(true);
    try {
      await api.put(`/issues/${id}/status`, {
        status: newStatus,
        notes: statusNote || undefined,
      });
      toast.success(`Issue ${newStatus.toLowerCase()} successfully`);
      fetchIssue();
      setStatusNote('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const handleMaintenanceUpdate = async () => {
    setUpdating(true);
    try {
      await api.put(`/issues/${id}/maintenance`, maintenanceData);
      toast.success('Maintenance details updated');
      fetchIssue();
    } catch (error) {
      toast.error('Failed to update maintenance');
    } finally {
      setUpdating(false);
    }
  };

  const handleMaintenanceChange = (e) => {
    const { name, value } = e.target;
    setMaintenanceData(prev => ({ ...prev, [name]: value }));
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-500">Issue not found</p>
        <Link to="/issues" className="btn-primary inline-block mt-4">Back to Issues</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-fadeIn">
      {/* Back Button */}
      <Link to="/issues" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6">
        <FiArrowLeft /> Back to Issues
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{issue.title}</h1>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span className="text-sm text-gray-500 font-mono">#{issue.issueNumber}</span>
            <span className={`badge ${getStatusColor(issue.status)} capitalize`}>{issue.status}</span>
            <span className={`badge ${getPriorityColor(issue.priority)} capitalize`}>{issue.priority}</span>
            <span className="badge badge-gray">{issue.category}</span>
          </div>
          <p className="text-sm text-gray-500 mt-1">Asset: {issue.asset?.name} ({issue.asset?.code})</p>
          <p className="text-sm text-gray-500">📍 {issue.asset?.location}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {issue.status === 'Reported' && (
            <button
              onClick={() => handleStatusUpdate('Assigned')}
              className="btn-primary text-sm flex items-center gap-1"
              disabled={updating}
            >
              <FiUser size={16} /> Assign
            </button>
          )}
          {issue.status === 'Assigned' && (
            <button
              onClick={() => handleStatusUpdate('Inspection Started')}
              className="btn-primary text-sm flex items-center gap-1"
              disabled={updating}
            >
              <FiClock size={16} /> Start Inspection
            </button>
          )}
          {(issue.status === 'Inspection Started' || issue.status === 'Waiting for Parts') && (
            <button
              onClick={() => handleStatusUpdate('Maintenance In Progress')}
              className="btn-primary text-sm flex items-center gap-1"
              disabled={updating}
            >
              <FiEdit2 size={16} /> Start Maintenance
            </button>
          )}
          {(issue.status === 'Maintenance In Progress' || issue.status === 'Waiting for Parts') && (
            <button
              onClick={() => handleStatusUpdate('Resolved')}
              className="btn-success text-sm flex items-center gap-1"
              disabled={updating}
            >
              <FiCheckCircle size={16} /> Resolve
            </button>
          )}
          {(issue.status === 'Resolved' || issue.status === 'Closed') && (
            <button
              onClick={() => handleStatusUpdate('Reopened')}
              className="btn-danger text-sm flex items-center gap-1"
              disabled={updating}
            >
              <FiRefreshCw size={16} /> Reopen
            </button>
          )}
        </div>
      </div>

      {/* Status Note Input */}
      {(issue.status === 'Reported' || issue.status === 'Assigned' || issue.status === 'Maintenance In Progress' || issue.status === 'Resolved') && (
        <div className="card mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status Note {issue.status === 'Resolved' && <span className="text-red-500">*</span>}
          </label>
          <div className="flex gap-3">
            <input
              type="text"
              className="input-field flex-1"
              placeholder="Add a note for this status update..."
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
            />
            {issue.status === 'Reported' && (
              <button
                onClick={() => handleStatusUpdate('Assigned')}
                className="btn-primary"
                disabled={updating}
              >
                Assign
              </button>
            )}
          </div>
        </div>
      )}

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Issue Details */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-700 border-b pb-2">Issue Details</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Reported By</span>
              <span className="text-sm font-medium">{issue.reportedBy?.name || 'Anonymous'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Email</span>
              <span className="text-sm font-medium">{issue.reportedBy?.email || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Phone</span>
              <span className="text-sm font-medium">{issue.reportedBy?.phone || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Created</span>
              <span className="text-sm font-medium">{new Date(issue.createdAt).toLocaleString()}</span>
            </div>
            {issue.resolvedAt && (
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Resolved</span>
                <span className="text-sm font-medium text-green-600">{new Date(issue.resolvedAt).toLocaleString()}</span>
              </div>
            )}
          </div>
        </div>

        {/* Assignment */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-700 border-b pb-2">Assignment</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Assigned To</span>
              <span className="text-sm font-medium">{issue.assignedTo?.name || 'Not assigned'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Status</span>
              <span className={`badge ${getStatusColor(issue.status)} capitalize`}>{issue.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Priority</span>
              <span className={`badge ${getPriorityColor(issue.priority)} capitalize`}>{issue.priority}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="card mt-6">
        <h2 className="font-semibold text-gray-700 border-b pb-2 mb-4">Description</h2>
        <p className="text-gray-600 whitespace-pre-wrap">{issue.description}</p>
      </div>

      {/* AI Suggestions */}
      {issue.aiSuggestions && issue.aiSuggestions.used && (
        <div className="card mt-6 bg-blue-50 border border-blue-200">
          <h2 className="font-semibold text-gray-700 border-b border-blue-200 pb-2 mb-4 flex items-center gap-2">
            <FiCpu className="text-blue-600" /> AI Suggestions
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Title</span>
              <span className="font-medium">{issue.aiSuggestions.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Category</span>
              <span className="font-medium">{issue.aiSuggestions.category}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Priority</span>
              <span className="font-medium">{issue.aiSuggestions.priority}</span>
            </div>
            {issue.aiSuggestions.possibleCauses && (
              <div>
                <span className="text-gray-600">Possible Causes:</span>
                <ul className="list-disc list-inside mt-1 text-gray-700">
                  {issue.aiSuggestions.possibleCauses.map((cause, i) => (
                    <li key={i}>{cause}</li>
                  ))}
                </ul>
              </div>
            )}
            {issue.aiSuggestions.initialChecks && (
              <div>
                <span className="text-gray-600">Initial Checks:</span>
                <ul className="list-disc list-inside mt-1 text-gray-700">
                  {issue.aiSuggestions.initialChecks.map((check, i) => (
                    <li key={i}>{check}</li>
                  ))}
                </ul>
              </div>
            )}
            {issue.aiSuggestions.safetyWarning && (
              <div className="mt-2 p-2 bg-red-100 text-red-700 rounded-lg">
                ⚠️ {issue.aiSuggestions.safetyWarning}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Maintenance Details */}
      {(issue.status === 'Maintenance In Progress' || issue.status === 'Resolved' || issue.status === 'Closed') && (
        <div className="card mt-6">
          <h2 className="font-semibold text-gray-700 border-b pb-2 mb-4">Maintenance Details</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Inspection Notes</label>
              <textarea
                name="inspectionNotes"
                className="input-field"
                rows="2"
                value={maintenanceData.inspectionNotes}
                onChange={handleMaintenanceChange}
                placeholder="What did you find during inspection?"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Actions Performed</label>
              <textarea
                name="actions"
                className="input-field"
                rows="2"
                value={maintenanceData.actions}
                onChange={handleMaintenanceChange}
                placeholder="What work was performed?"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Parts Replaced</label>
                <input
                  type="text"
                  name="parts"
                  className="input-field"
                  placeholder="Parts used"
                  value={maintenanceData.parts}
                  onChange={handleMaintenanceChange}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cost ($)</label>
                <input
                  type="number"
                  name="cost"
                  className="input-field"
                  placeholder="0.00"
                  value={maintenanceData.cost}
                  onChange={handleMaintenanceChange}
                  min="0"
                  step="0.01"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hours Spent</label>
              <input
                type="number"
                name="hours"
                className="input-field"
                placeholder="0"
                value={maintenanceData.hours}
                onChange={handleMaintenanceChange}
                min="0"
                step="0.5"
              />
            </div>
            <button
              onClick={handleMaintenanceUpdate}
              className="btn-primary"
              disabled={updating}
            >
              {updating ? 'Saving...' : 'Update Maintenance'}
            </button>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to={`/assets/${issue.asset?._id}`} className="btn-secondary text-sm">
          View Asset
        </Link>
        <button
          onClick={() => {
            navigator.clipboard.writeText(`Issue #${issue.issueNumber}: ${issue.title}`);
            toast.success('Copied to clipboard!');
          }}
          className="btn-secondary text-sm"
        >
          Copy Issue Info
        </button>
      </div>
    </div>
  );
};

export default IssueDetail;