import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiBarChart2,
  FiTrendingUp,
  FiTrendingDown,
  FiUsers, 
  FiBookOpen, 
  FiAward,
  FiTarget,
  FiCalendar,
  FiDownload,
  FiFilter,
  FiRefreshCw,
  FiEye,
  FiPieChart,
  FiActivity,
  FiStar,
  FiAlertCircle,
  FiCheckCircle
} from 'react-icons/fi';
import { useStateContext } from '../../../contexts/ContextProvider';

const ExamAnalytics = () => {
  const { currentColor, screenSize } = useStateContext();
  const [analyticsData, setAnalyticsData] = useState({});
  const [selectedPeriod, setSelectedPeriod] = useState('current_term');
  const [selectedClass, setSelectedClass] = useState('all');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  
  const isMobile = screenSize <= 768;

  useEffect(() => {
    fetchAnalyticsData();
  }, [selectedPeriod, selectedClass, selectedSubject]);

  const fetchAnalyticsData = async () => {
    setIsLoading(true);
    try {
      // Mock analytics data - replace with actual API call
      const mockData = {
        overview: {
          totalExams: 45,
          totalStudents: 1250,
          averagePerformance: 78.5,
          passPercentage: 92.3,
          topPerformers: 156,
          needsAttention: 23
        },
        examStats: {
          upcoming: 8,
          active: 3,
          completed: 34,
          cancelled: 0
        },
        performanceTrends: [
          { month: 'Jan', average: 75.2, passRate: 89.5 },
          { month: 'Feb', average: 77.8, passRate: 91.2 },
          { month: 'Mar', average: 78.5, passRate: 92.3 },
          { month: 'Apr', average: 79.1, passRate: 93.1 },
          { month: 'May', average: 80.2, passRate: 94.2 }
        ],
        subjectPerformance: [
          { subject: 'Mathematics', average: 82.5, students: 450, trend: 'up' },
          { subject: 'Science', average: 79.8, students: 450, trend: 'up' },
          { subject: 'English', average: 85.2, students: 450, trend: 'stable' },
          { subject: 'History', average: 76.3, students: 350, trend: 'down' },
          { subject: 'Geography', average: 78.9, students: 350, trend: 'up' }
        ],
        classPerformance: [
          { class: 'Class 10', average: 81.2, students: 180, rank: 1 },
          { class: 'Class 9', average: 79.5, students: 165, rank: 2 },
          { class: 'Class 8', average: 77.8, students: 155, rank: 3 },
          { class: 'Class 7', average: 76.1, students: 145, rank: 4 },
          { class: 'Class 6', average: 74.5, students: 140, rank: 5 }
        ],
        recentExams: [
          { name: 'Mid Term 2024', date: '2024-03-15', students: 450, average: 78.5, status: 'completed' },
          { name: 'Unit Test 3', date: '2024-03-01', students: 350, average: 82.1, status: 'completed' },
          { name: 'Weekly Assessment', date: '2024-02-25', students: 280, average: 75.8, status: 'completed' },
          { name: 'Monthly Test', date: '2024-02-15', students: 420, average: 79.3, status: 'completed' }
        ],
        alerts: [
          { type: 'warning', message: 'Class 7B performance below average in Mathematics', priority: 'high' },
          { type: 'info', message: '15 students absent in recent Science exam', priority: 'medium' },
          { type: 'success', message: 'Class 10A achieved 95% pass rate', priority: 'low' }
        ]
      };
      setAnalyticsData(mockData);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPerformanceColor = (value, threshold = 75) => {
    if (value >= threshold + 10) return 'text-green-600 bg-green-100';
    if (value >= threshold) return 'text-blue-600 bg-blue-100';
    if (value >= threshold - 10) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return <FiTrendingUp className="w-4 h-4 text-green-500" />;
      case 'down': return <FiTrendingDown className="w-4 h-4 text-red-500" />;
      default: return <FiActivity className="w-4 h-4 text-gray-500" />;
    }
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case 'warning': return <FiAlertCircle className="w-5 h-5 text-orange-500" />;
      case 'success': return <FiCheckCircle className="w-5 h-5 text-green-500" />;
      default: return <FiActivity className="w-5 h-5 text-blue-500" />;
    }
  };

  const StatCard = ({ title, value, subtitle, icon, color, trend }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          {icon}
        </div>
      </div>
      {trend && (
        <div className="flex items-center mt-3 pt-3 border-t border-gray-100">
          {getTrendIcon(trend.direction)}
          <span className={`ml-2 text-sm ${
            trend.direction === 'up' ? 'text-green-600' : 
            trend.direction === 'down' ? 'text-red-600' : 'text-gray-600'
          }`}>
            {trend.value}% from last period
          </span>
        </div>
      )}
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-4 sm:px-6 py-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">Exam Analytics</h1>
              <p className="text-gray-600">Comprehensive insights into examination performance and trends</p>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={fetchAnalyticsData}
                disabled={isLoading}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <FiRefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
              
              <button
                style={{ backgroundColor: currentColor }}
                className="flex items-center px-4 py-2 text-white rounded-lg hover:opacity-90 transition-opacity"
              >
                <FiDownload className="mr-2" />
                Export Report
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="current_term">Current Term</option>
              <option value="last_term">Last Term</option>
              <option value="current_year">Current Year</option>
              <option value="last_year">Last Year</option>
            </select>

            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Classes</option>
              <option value="Class 10">Class 10</option>
              <option value="Class 9">Class 9</option>
              <option value="Class 8">Class 8</option>
              <option value="Class 7">Class 7</option>
              <option value="Class 6">Class 6</option>
            </select>

            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Subjects</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Science">Science</option>
              <option value="English">English</option>
              <option value="History">History</option>
              <option value="Geography">Geography</option>
            </select>
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-6 py-6 max-w-7xl mx-auto">
        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="p-6 border-b border-gray-200">
            <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
              {[
                { id: 'overview', label: 'Overview', icon: <FiBarChart2 className="w-4 h-4" /> },
                { id: 'performance', label: 'Performance', icon: <FiTrendingUp className="w-4 h-4" /> },
                { id: 'subjects', label: 'Subjects', icon: <FiBookOpen className="w-4 h-4" /> },
                { id: 'classes', label: 'Classes', icon: <FiUsers className="w-4 h-4" /> }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.icon}
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  {/* Overview Stats */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <StatCard
                      title="Total Exams"
                      value={analyticsData.overview?.totalExams || 0}
                      subtitle="This academic year"
                      icon={<FiBookOpen className="w-6 h-6 text-blue-600" />}
                      color="bg-blue-100"
                      trend={{ direction: 'up', value: 12 }}
                    />
                    
                    <StatCard
                      title="Total Students"
                      value={analyticsData.overview?.totalStudents || 0}
                      subtitle="Across all classes"
                      icon={<FiUsers className="w-6 h-6 text-green-600" />}
                      color="bg-green-100"
                      trend={{ direction: 'up', value: 5 }}
                    />
                    
                    <StatCard
                      title="Average Performance"
                      value={`${analyticsData.overview?.averagePerformance || 0}%`}
                      subtitle="Overall score"
                      icon={<FiTarget className="w-6 h-6 text-purple-600" />}
                      color="bg-purple-100"
                      trend={{ direction: 'up', value: 3.2 }}
                    />
                    
                    <StatCard
                      title="Pass Percentage"
                      value={`${analyticsData.overview?.passPercentage || 0}%`}
                      subtitle="Students passing"
                      icon={<FiAward className="w-6 h-6 text-orange-600" />}
                      color="bg-orange-100"
                      trend={{ direction: 'up', value: 2.1 }}
                    />
                    
                    <StatCard
                      title="Top Performers"
                      value={analyticsData.overview?.topPerformers || 0}
                      subtitle="Above 85% score"
                      icon={<FiStar className="w-6 h-6 text-yellow-600" />}
                      color="bg-yellow-100"
                      trend={{ direction: 'up', value: 8 }}
                    />
                    
                    <StatCard
                      title="Needs Attention"
                      value={analyticsData.overview?.needsAttention || 0}
                      subtitle="Below 60% score"
                      icon={<FiAlertCircle className="w-6 h-6 text-red-600" />}
                      color="bg-red-100"
                      trend={{ direction: 'down', value: 15 }}
                    />
                  </div>

                  {/* Recent Exams */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Exams</h3>
                    <div className="space-y-3">
                      {analyticsData.recentExams?.map((exam, index) => (
                        <div key={index} className="flex items-center justify-between p-4 bg-white rounded-lg">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{exam.name}</h4>
                            <p className="text-sm text-gray-600">{exam.date} • {exam.students} students</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">{exam.average}%</p>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPerformanceColor(exam.average)}`}>
                              {exam.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Alerts */}
                  {analyticsData.alerts?.length > 0 && (
                    <div className="bg-gray-50 rounded-xl p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Alerts & Notifications</h3>
                      <div className="space-y-3">
                        {analyticsData.alerts.map((alert, index) => (
                          <div key={index} className="flex items-start gap-3 p-4 bg-white rounded-lg">
                            {getAlertIcon(alert.type)}
                            <div className="flex-1">
                              <p className="text-sm text-gray-900">{alert.message}</p>
                              <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs font-medium ${
                                alert.priority === 'high' ? 'bg-red-100 text-red-600' :
                                alert.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                                'bg-green-100 text-green-600'
                              }`}>
                                {alert.priority} priority
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamAnalytics;
