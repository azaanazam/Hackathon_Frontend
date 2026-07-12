import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axiosConfig';
import { Link } from 'react-router-dom';
import { 
  FiBox, 
  FiAlertTriangle, 
  FiCheckCircle, 
  FiClock, 
  FiPlus,
  FiTrendingUp,
  FiTrendingDown,
  FiActivity,
  FiCalendar,
  FiUser,
  FiArrowRight
} from 'react-icons/fi';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalAssets: 0,
    openIssues: 0,
    resolvedIssues: 0,
    inProgress: 0,
    criticalIssues: 0,
  });
  const [recentIssues, setRecentIssues] = useState([]);
  const [recentAssets, setRecentAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assetStats, setAssetStats] = useState({
    byCategory: [],
    health: { healthy: 0, issues: 0, critical: 0 }
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [assetsRes, issuesRes, statsRes] = await Promise.all([
        api.get('/assets?limit=5'),
        api.get('/issues?limit=5'),
        api.get('/assets/stats/summary'),
      ]);

      const assets = assetsRes.data.data || [];
      setRecentAssets(assets);

      const issues = issuesRes.data.data || [];
      const openIssues = issues.filter(i => !['Resolved', 'Closed'].includes(i.status));
      const criticalIssues = issues.filter(i => i.priority === 'Critical' && !['Resolved', 'Closed'].includes(i.status));

      setStats({
        totalAssets: assetsRes.data.total || 0,
        openIssues: openIssues.length,
        resolvedIssues: issues.filter(i => i.status === 'Resolved' || i.status === 'Closed').length,
        inProgress: issues.filter(i => ['Assigned', 'Inspection Started', 'Maintenance In Progress', 'Waiting for Parts'].includes(i.status)).length,
        criticalIssues: criticalIssues.length,
      });

      if (statsRes.data.success) {
        setAssetStats({
          byCategory: statsRes.data.data.byCategory || [],
          health: statsRes.data.data.health || { healthy: 0, issues: 0, critical: 0 }
        });
      }

      setRecentIssues(issues.slice(0, 5));
    } catch (error) {
      console.error('Dashboard fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      'Reported': 'badge-warning',
      'Assigned': 'badge-info',
      'Inspection Started': 'badge-info',
      'Maintenance In Progress': 'badge-warning',
      'Waiting for Parts': 'badge-warning',
      'Resolved': 'badge-success',
      'Closed': 'badge-gray',
      'Reopened': 'badge-danger',
    };
    return map[status] || 'badge-gray';
  };

  const getPriorityBadge = (priority) => {
    const map = {
      'Low': 'badge-gray',
      'Medium': 'badge-info',
      'High': 'badge-warning',
      'Critical': 'badge-danger',
    };
    return map[priority] || 'badge-gray';
  };

  const statCards = [
    { 
      label: 'Total Assets', 
      value: stats.totalAssets, 
      icon: FiBox, 
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      link: '/assets'
    },
    { 
      label: 'Open Issues', 
      value: stats.openIssues, 
      icon: FiAlertTriangle, 
      color: 'text-red-500',
      bg: 'bg-red-50',
      link: '/issues'
    },
    { 
      label: 'In Progress', 
      value: stats.inProgress, 
      icon: FiClock, 
      color: 'text-yellow-500',
      bg: 'bg-yellow-50',
      link: '/issues'
    },
    { 
      label: 'Resolved', 
      value: stats.resolvedIssues, 
      icon: FiCheckCircle, 
      color: 'text-green-500',
      bg: 'bg-green-50',
      link: '/issues'
    },
  ];

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 sm:w-16 h-12 sm:h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm sm:text-base text-gray-600 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-responsive py-4 sm:py-6 lg:py-8 animate-fadeIn">
      
      {/* Welcome Section */}
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
              Welcome back, {user?.name} 👋
            </h1>
            <p className="text-sm sm:text-base text-gray-500 mt-1">
              Here's what's happening with your assets today
            </p>
          </div>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            <Link to="/assets/new" className="btn-primary flex items-center gap-2 text-sm sm:text-base">
              <FiPlus size={18} /> Add Asset
            </Link>
            <Link to="/issues/new" className="btn-secondary flex items-center gap-2 text-sm sm:text-base">
              <FiAlertTriangle size={18} /> Report Issue
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid - Responsive */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
        {statCards.map((stat, index) => (
          <Link 
            key={index} 
            to={stat.link}
            className="stat-card hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
              <div className={`p-2 sm:p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`text-xl sm:text-2xl ${stat.color}`} />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Critical Issues Alert - Responsive */}
      {stats.criticalIssues > 0 && (
        <div className="mb-6 sm:mb-8 bg-red-50 border border-red-200 rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg shrink-0">
              <FiAlertTriangle className="text-red-500 text-lg sm:text-xl" />
            </div>
            <div>
              <p className="font-semibold text-red-700 text-sm sm:text-base">
                {stats.criticalIssues} Critical Issue{stats.criticalIssues > 1 ? 's' : ''} Need Immediate Attention!
              </p>
              <p className="text-xs sm:text-sm text-red-600">Please check these issues urgently</p>
            </div>
          </div>
          <Link to="/issues?priority=Critical" className="btn-danger text-sm flex items-center gap-1 shrink-0">
            View Now <FiArrowRight size={16} />
          </Link>
        </div>
      )}

      {/* Charts Section - Responsive */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
        {/* Asset Health */}
        <div className="card">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Asset Health Overview</h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Healthy</span>
                <span className="font-semibold text-green-600">{assetStats.health.healthy} assets</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-green-500 rounded-full h-2.5 transition-all duration-1000"
                  style={{ width: `${stats.totalAssets ? (assetStats.health.healthy / stats.totalAssets) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Has Issues</span>
                <span className="font-semibold text-yellow-600">{assetStats.health.issues} assets</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-yellow-500 rounded-full h-2.5 transition-all duration-1000"
                  style={{ width: `${stats.totalAssets ? (assetStats.health.issues / stats.totalAssets) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Critical</span>
                <span className="font-semibold text-red-600">{assetStats.health.critical} assets</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-red-500 rounded-full h-2.5 transition-all duration-1000"
                  style={{ width: `${stats.totalAssets ? (assetStats.health.critical / stats.totalAssets) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="card">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Assets by Category</h2>
          <div className="space-y-3">
            {assetStats.byCategory.length > 0 ? (
              assetStats.byCategory.slice(0, 5).map((cat, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm text-gray-600 truncate">{cat._id}</span>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-20 sm:w-32 md:w-48 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 rounded-full h-2 transition-all duration-1000"
                        style={{ width: `${stats.totalAssets ? (cat.count / stats.totalAssets) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="text-xs sm:text-sm font-semibold text-gray-700">{cat.count}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No assets found</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity - Responsive */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Recent Issues */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900">Recent Issues</h2>
            <Link to="/issues" className="text-xs sm:text-sm text-blue-600 hover:underline font-medium flex items-center gap-1">
              View all <FiArrowRight size={14} />
            </Link>
          </div>
          {recentIssues.length > 0 ? (
            <div className="space-y-2 sm:space-y-3">
              {recentIssues.map((issue) => (
                <Link 
                  key={issue._id} 
                  to={`/issues/${issue._id}`}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-2 sm:p-3 hover:bg-gray-50 rounded-lg transition-colors border border-transparent hover:border-gray-200 gap-2"
                >
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <span className={`badge ${getStatusBadge(issue.status)} capitalize text-xs shrink-0`}>
                      {issue.status}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{issue.title}</p>
                      <div className="flex flex-wrap items-center gap-1 sm:gap-2 text-xs text-gray-500">
                        <span className="truncate">{issue.asset?.name || 'Unknown'}</span>
                        <span>•</span>
                        <span className={`badge ${getPriorityBadge(issue.priority)} capitalize text-xs`}>
                          {issue.priority}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 shrink-0">
                    {new Date(issue.createdAt).toLocaleDateString()}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 sm:py-8 text-gray-500">
              <FiCheckCircle className="text-3xl sm:text-4xl mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No issues reported yet</p>
              <Link to="/issues/new" className="text-sm text-blue-600 hover:underline">
                Report an issue →
              </Link>
            </div>
          )}
        </div>

        {/* Recent Assets */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900">Recent Assets</h2>
            <Link to="/assets" className="text-xs sm:text-sm text-blue-600 hover:underline font-medium flex items-center gap-1">
              View all <FiArrowRight size={14} />
            </Link>
          </div>
          {recentAssets.length > 0 ? (
            <div className="space-y-2 sm:space-y-3">
              {recentAssets.map((asset) => (
                <Link 
                  key={asset._id} 
                  to={`/assets/${asset._id}`}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-2 sm:p-3 hover:bg-gray-50 rounded-lg transition-colors border border-transparent hover:border-gray-200 gap-2"
                >
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs sm:text-sm flex-shrink-0">
                      {asset.code?.charAt(0) || 'A'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{asset.name}</p>
                      <div className="flex flex-wrap items-center gap-1 sm:gap-2 text-xs text-gray-500">
                        <span className="font-mono">{asset.code}</span>
                        <span>•</span>
                        <span className={`badge ${
                          asset.status === 'Operational' ? 'badge-success' : 
                          asset.status === 'Issue Reported' ? 'badge-warning' :
                          asset.status === 'Out of Service' ? 'badge-danger' :
                          'badge-gray'
                        } capitalize text-xs`}>
                          {asset.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 shrink-0 truncate">
                    {asset.location || 'N/A'}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 sm:py-8 text-gray-500">
              <FiBox className="text-3xl sm:text-4xl mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No assets added yet</p>
              <Link to="/assets/new" className="text-sm text-blue-600 hover:underline">
                Add your first asset →
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats Footer - Responsive */}
      <div className="mt-6 sm:mt-8 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 p-3 sm:p-4 bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="text-center">
          <p className="text-lg sm:text-2xl font-bold text-blue-600">{stats.totalAssets}</p>
          <p className="text-[10px] sm:text-xs text-gray-500">Total Assets</p>
        </div>
        <div className="text-center">
          <p className="text-lg sm:text-2xl font-bold text-red-500">{stats.openIssues}</p>
          <p className="text-[10px] sm:text-xs text-gray-500">Open Issues</p>
        </div>
        <div className="text-center">
          <p className="text-lg sm:text-2xl font-bold text-yellow-500">{stats.inProgress}</p>
          <p className="text-[10px] sm:text-xs text-gray-500">In Progress</p>
        </div>
        <div className="text-center">
          <p className="text-lg sm:text-2xl font-bold text-green-500">{stats.resolvedIssues}</p>
          <p className="text-[10px] sm:text-xs text-gray-500">Resolved</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;