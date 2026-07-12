import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosConfig';
import { FiPlus, FiSearch, FiEye, FiAlertTriangle } from 'react-icons/fi';

const IssueList = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    try {
      const response = await api.get('/issues');
      setIssues(response.data.data || []);
    } catch (error) {
      console.error('Error fetching issues:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'Reported': 'bg-yellow-100 text-yellow-700',
      'Assigned': 'bg-blue-100 text-blue-700',
      'Inspection Started': 'bg-purple-100 text-purple-700',
      'Maintenance In Progress': 'bg-orange-100 text-orange-700',
      'Waiting for Parts': 'bg-pink-100 text-pink-700',
      'Resolved': 'bg-green-100 text-green-700',
      'Closed': 'bg-gray-100 text-gray-700',
      'Reopened': 'bg-red-100 text-red-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'Low': 'bg-gray-100 text-gray-700',
      'Medium': 'bg-blue-100 text-blue-700',
      'High': 'bg-yellow-100 text-yellow-700',
      'Critical': 'bg-red-100 text-red-700',
    };
    return colors[priority] || 'bg-gray-100 text-gray-700';
  };

  const getPriorityIcon = (priority) => {
    if (priority === 'Critical') return '🔴';
    if (priority === 'High') return '🟠';
    if (priority === 'Medium') return '🟡';
    return '🟢';
  };

  const filteredIssues = issues.filter(issue => {
    const matchSearch = issue.title?.toLowerCase().includes(search.toLowerCase()) ||
                        issue.issueNumber?.toLowerCase().includes(search.toLowerCase()) ||
                        issue.asset?.name?.toLowerCase().includes(search.toLowerCase()) ||
                        issue.asset?.code?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus ? issue.status === filterStatus : true;
    const matchPriority = filterPriority ? issue.priority === filterPriority : true;
    return matchSearch && matchStatus && matchPriority;
  });

  // Stats
  const totalIssues = issues.length;
  const openIssues = issues.filter(i => !['Resolved', 'Closed'].includes(i.status)).length;
  const criticalIssues = issues.filter(i => i.priority === 'Critical' && !['Resolved', 'Closed'].includes(i.status)).length;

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
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Issues</h1>
          <p className="text-gray-500 text-sm">Track and manage all maintenance issues</p>
        </div>
        <Link to="/issues/new" className="btn-primary flex items-center gap-2 text-sm">
          <FiPlus size={18} /> Report Issue
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <p className="text-2xl font-bold text-gray-900">{totalIssues}</p>
          <p className="text-sm text-gray-500">Total Issues</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <p className="text-2xl font-bold text-yellow-600">{openIssues}</p>
          <p className="text-sm text-gray-500">Open Issues</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <p className="text-2xl font-bold text-red-600">{criticalIssues}</p>
          <p className="text-sm text-gray-500">Critical Issues</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search issues by title, number or asset..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">All Status</option>
          <option value="Reported">Reported</option>
          <option value="Assigned">Assigned</option>
          <option value="Inspection Started">Inspection Started</option>
          <option value="Maintenance In Progress">In Progress</option>
          <option value="Waiting for Parts">Waiting for Parts</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
          <option value="Reopened">Reopened</option>
        </select>
        <select
          className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
        >
          <option value="">All Priority</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Critical">Critical</option>
        </select>
      </div>

      {/* Issues List */}
      {filteredIssues.length > 0 ? (
        <div className="space-y-4">
          {filteredIssues.map((issue) => (
            <Link
              key={issue._id}
              to={`/issues/${issue._id}`}
              className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 block border border-gray-100 hover:border-blue-200"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-3 flex-wrap">
                    <span className={`badge ${getStatusColor(issue.status)} capitalize shrink-0`}>
                      {issue.status}
                    </span>
                    <span className={`badge ${getPriorityColor(issue.priority)} capitalize shrink-0 flex items-center gap-1`}>
                      {getPriorityIcon(issue.priority)} {issue.priority}
                    </span>
                    <h3 className="font-semibold text-gray-900 truncate">{issue.title}</h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-sm">
                    <span className="text-gray-500 font-mono">#{issue.issueNumber}</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-600">{issue.asset?.name || 'Unknown Asset'}</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-500">{issue.asset?.code || 'N/A'}</span>
                    {issue.assignedTo && (
                      <>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-500">👤 {issue.assignedTo.name}</span>
                      </>
                    )}
                  </div>
                  {issue.reportedBy?.name && (
                    <p className="text-xs text-gray-400 mt-1">
                      Reported by: {issue.reportedBy.name}
                      {issue.reportedBy.email && ` (${issue.reportedBy.email})`}
                    </p>
                  )}
                </div>
                <div className="flex flex-col items-end shrink-0">
                  <span className="text-xs text-gray-400">
                    {new Date(issue.createdAt).toLocaleDateString()}
                  </span>
                  <span className="text-xs text-gray-400">
                    {new Date(issue.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {issue.resolvedAt && (
                    <span className="text-xs text-green-600 mt-1">
                      ✅ Resolved {new Date(issue.resolvedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-xl shadow-sm">
          <div className="text-6xl mb-4">✅</div>
          <h3 className="text-xl font-semibold text-gray-700">No issues found</h3>
          <p className="text-gray-500 mt-2">
            {search || filterStatus || filterPriority 
              ? 'Try adjusting your filters' 
              : 'No maintenance issues reported yet'}
          </p>
          {(search || filterStatus || filterPriority) && (
            <button
              onClick={() => {
                setSearch('');
                setFilterStatus('');
                setFilterPriority('');
              }}
              className="btn-secondary text-sm mt-4"
            >
              Clear Filters
            </button>
          )}
          {!search && !filterStatus && !filterPriority && (
            <Link to="/issues/new" className="btn-primary inline-flex items-center gap-2 mt-4">
              <FiPlus size={18} /> Report Issue
            </Link>
          )}
        </div>
      )}

      {/* Footer Stats */}
      {filteredIssues.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-6 text-sm text-gray-500">
          <span>Total: <strong className="text-gray-700">{issues.length}</strong></span>
          <span>Showing: <strong className="text-gray-700">{filteredIssues.length}</strong></span>
          <span>Open: <strong className="text-yellow-600">{openIssues}</strong></span>
          <span>Critical: <strong className="text-red-600">{criticalIssues}</strong></span>
        </div>
      )}
    </div>
  );
};

export default IssueList;