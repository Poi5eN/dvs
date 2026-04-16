import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiCalendar, 
  FiClock, 
  FiBookOpen, 
  FiTrendingUp,
  FiAward,
  FiUser,
  FiChevronLeft,
  FiChevronRight,
  FiMoreVertical,
  FiFilter,
  FiSearch
} from 'react-icons/fi';

const MobileExamInterface = ({ userRole = 'student', data = [], onAction }) => {
  const [activeView, setActiveView] = useState('list');
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // iPhone-style animations
  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction) => ({
      zIndex: 0,
      x: direction < 0 ? 300 : -300,
      opacity: 0
    })
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.3,
        ease: "easeOut"
      }
    }),
    tap: { scale: 0.98 }
  };

  const filteredData = data.filter(item => {
    const matchesSearch = item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.examType?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || item.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 safe-area-top">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold text-gray-900">
              {userRole === 'student' ? 'My Exams' : 
               userRole === 'parent' ? "Child's Exams" : 'Exam Management'}
            </h1>
            <button className="p-2 text-gray-400 hover:text-gray-600">
              <FiMoreVertical />
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative mb-4">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search exams..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-100 border-0 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all duration-200"
            />
          </div>

          {/* Filter Tabs */}
          <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
            {['all', 'upcoming', 'active', 'completed'].map(status => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all duration-200 ${
                  filterStatus === status
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {activeView === 'list' && (
            <motion.div
              key="list"
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="h-full overflow-y-auto"
            >
              <div className="p-4 space-y-3">
                {filteredData.length > 0 ? (
                  filteredData.map((item, index) => (
                    <motion.div
                      key={item._id}
                      custom={index}
                      variants={cardVariants}
                      initial="hidden"
                      animate="visible"
                      whileTap="tap"
                      onClick={() => {
                        setSelectedItem(item);
                        setActiveView('detail');
                      }}
                      className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 active:bg-gray-50"
                    >
                      <ExamCard item={item} userRole={userRole} />
                    </motion.div>
                  ))
                ) : (
                  <EmptyState searchTerm={searchTerm} />
                )}
              </div>
            </motion.div>
          )}

          {activeView === 'detail' && selectedItem && (
            <motion.div
              key="detail"
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="h-full bg-white"
            >
              <ExamDetail 
                item={selectedItem} 
                userRole={userRole}
                onBack={() => setActiveView('list')}
                onAction={onAction}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Safe Area */}
      <div className="safe-area-bottom bg-white"></div>
    </div>
  );
};

// Exam Card Component
const ExamCard = ({ item, userRole }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-800';
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">{item.name}</h3>
          <p className="text-sm text-gray-600">{item.examType} • {item.term}</p>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
          {item.status}
        </span>
      </div>

      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center text-gray-600">
          <FiCalendar className="mr-1" />
          <span>{formatDate(item.startDate)} - {formatDate(item.endDate)}</span>
        </div>
        <div className="flex items-center text-gray-600">
          <FiBookOpen className="mr-1" />
          <span>{item.subjects?.length || 0} subjects</span>
        </div>
      </div>

      {item.results && userRole !== 'admin' && (
        <div className="bg-blue-50 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-lg font-bold text-blue-600">{item.results.percentage}%</div>
              <div className="text-xs text-blue-600">Grade {item.results.grade}</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-gray-900">Rank #{item.results.rank}</div>
              <div className="text-xs text-gray-500">Class Average: {item.results.classAverage}%</div>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-end">
        <FiChevronRight className="text-gray-400" />
      </div>
    </div>
  );
};

// Exam Detail Component
const ExamDetail = ({ item, userRole, onBack, onAction }) => {
  const [activeTab, setActiveTab] = useState('overview');

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="flex items-center mb-4">
          <button
            onClick={onBack}
            className="p-2 -ml-2 text-gray-600 hover:text-gray-900"
          >
            <FiChevronLeft />
          </button>
          <h2 className="text-lg font-semibold text-gray-900 ml-2">Exam Details</h2>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          {['overview', 'schedule', 'results'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === tab
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <OverviewTab item={item} />
            </motion.div>
          )}

          {activeTab === 'schedule' && (
            <motion.div
              key="schedule"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <ScheduleTab item={item} formatDate={formatDate} formatTime={formatTime} />
            </motion.div>
          )}

          {activeTab === 'results' && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <ResultsTab item={item} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab = ({ item }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'active': return 'bg-green-100 text-green-800 border-green-200';
      case 'completed': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-4">
      {/* Basic Info Card */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-200">
        <h3 className="font-bold text-gray-900 text-lg mb-2">{item.name}</h3>
        <div className="flex items-center space-x-3 mb-3">
          <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(item.status)}`}>
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </span>
          <span className="text-sm text-gray-600">{item.examType}</span>
          <span className="text-sm text-gray-600">{item.term}</span>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Start Date:</span>
            <p className="font-medium">{new Date(item.startDate).toLocaleDateString()}</p>
          </div>
          <div>
            <span className="text-gray-500">End Date:</span>
            <p className="font-medium">{new Date(item.endDate).toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-xl p-4 border border-gray-200 text-center">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <FiBookOpen className="text-blue-600" />
          </div>
          <div className="text-xl font-bold text-gray-900">{item.subjects?.length || 0}</div>
          <div className="text-sm text-gray-500">Subjects</div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-gray-200 text-center">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <FiClock className="text-green-600" />
          </div>
          <div className="text-xl font-bold text-gray-900">
            {item.subjects?.reduce((total, subject) => total + (subject.assessments?.length || 1), 0) || 0}
          </div>
          <div className="text-sm text-gray-500">Assessments</div>
        </div>
      </div>

      {/* Performance Summary (if results available) */}
      {item.results && (
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
            <FiTrendingUp className="mr-2 text-green-500" />
            Performance Summary
          </h4>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{item.results.percentage}%</div>
              <div className="text-sm text-gray-500">Percentage</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">#{item.results.rank}</div>
              <div className="text-sm text-gray-500">Class Rank</div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Grade:</span>
              <span className="font-semibold text-gray-900">{item.results.grade}</span>
            </div>
            <div className="flex items-center justify-between text-sm mt-1">
              <span className="text-gray-600">Class Average:</span>
              <span className="font-semibold text-gray-900">{item.results.classAverage}%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Schedule Tab Component
const ScheduleTab = ({ item, formatDate, formatTime }) => {
  return (
    <div className="space-y-3">
      {item.subjects?.map((subject, index) => (
        <div key={index} className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="flex items-start justify-between mb-3">
            <h4 className="font-semibold text-gray-900">{subject.name}</h4>
            <div className="text-right text-sm">
              <div className="font-medium text-gray-900">{formatDate(subject.examDate)}</div>
              <div className="text-gray-500">
                {formatTime(subject.startTime)} - {formatTime(subject.endTime)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Total Marks:</span>
              <p className="font-medium">{subject.totalMarks}</p>
            </div>
            <div>
              <span className="text-gray-500">Passing Marks:</span>
              <p className="font-medium">{subject.passingMarks}</p>
            </div>
          </div>

          {subject.syllabus && (
            <div className="mt-3">
              <span className="text-gray-500 text-sm">Syllabus:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {subject.syllabus.map((topic, topicIndex) => (
                  <span
                    key={topicIndex}
                    className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

// Results Tab Component
const ResultsTab = ({ item }) => {
  const getGradeColor = (grade) => {
    if (grade === 'A' || grade === 'A+') return 'text-green-600 bg-green-100';
    if (grade === 'B' || grade === 'B+') return 'text-blue-600 bg-blue-100';
    if (grade === 'C' || grade === 'C+') return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  if (!item.results) {
    return (
      <div className="text-center py-12">
        <FiAward className="mx-auto text-4xl text-gray-300 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Results Not Available</h3>
        <p className="text-gray-500">Results will be published after the exam is completed.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Overall Result */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-4 border border-green-200">
        <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
          <FiAward className="mr-2 text-green-500" />
          Overall Result
        </h4>

        <div className="grid grid-cols-3 gap-4 text-center mb-4">
          <div>
            <div className="text-2xl font-bold text-green-600">{item.results.percentage}%</div>
            <div className="text-xs text-gray-500">Percentage</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600">#{item.results.rank}</div>
            <div className="text-xs text-gray-500">Rank</div>
          </div>
          <div>
            <div className={`text-2xl font-bold px-3 py-1 rounded-full ${getGradeColor(item.results.grade)}`}>
              {item.results.grade}
            </div>
            <div className="text-xs text-gray-500 mt-1">Grade</div>
          </div>
        </div>

        <div className="text-center text-sm text-gray-600">
          Marks: {item.results.obtainedMarks}/{item.results.totalMarks} •
          Class Average: {item.results.classAverage}%
        </div>
      </div>

      {/* Subject-wise Results */}
      <div className="space-y-3">
        <h4 className="font-semibold text-gray-900">Subject-wise Results</h4>
        {item.subjects?.map((subject, index) => (
          <div key={index} className="bg-white rounded-xl p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h5 className="font-medium text-gray-900">{subject.name}</h5>
              <div className={`px-2 py-1 rounded text-xs font-medium ${getGradeColor(subject.grade)}`}>
                {subject.grade}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Marks:</span>
                <p className="font-medium">{subject.obtainedMarks}/{subject.totalMarks}</p>
              </div>
              <div>
                <span className="text-gray-500">Percentage:</span>
                <p className="font-medium">{((subject.obtainedMarks / subject.totalMarks) * 100).toFixed(1)}%</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Empty State Component
const EmptyState = ({ searchTerm }) => {
  return (
    <div className="text-center py-12">
      <FiBookOpen className="mx-auto text-4xl text-gray-300 mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        {searchTerm ? 'No exams found' : 'No exams available'}
      </h3>
      <p className="text-gray-500">
        {searchTerm
          ? 'Try adjusting your search terms or filters'
          : 'Exams will appear here when they are scheduled'
        }
      </p>
    </div>
  );
};

export default MobileExamInterface;
