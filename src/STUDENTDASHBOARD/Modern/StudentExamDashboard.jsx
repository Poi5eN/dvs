import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiCalendar,
  FiClock,
  FiBookOpen,
  FiTrendingUp,
  FiAward,
  FiAlertCircle,
  FiCheckCircle,
  FiEye,
  FiDownload,
  FiBell,
  FiFilter,
  FiSearch,
  FiMapPin,
  FiUser,
  FiBarChart3,
  FiTarget,
  FiStar,
  FiRefreshCw
} from 'react-icons/fi';
import { useStateContext } from '../../contexts/ContextProvider';
import moment from 'moment';

const StudentExamDashboard = () => {
  const { currentColor, screenSize } = useStateContext();
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [notifications, setNotifications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSubject, setFilterSubject] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards', 'timeline'

  const isMobile = screenSize <= 768;

  useEffect(() => {
    fetchStudentExams();
    fetchNotifications();
  }, []);

  const fetchStudentExams = async () => {
    setIsLoading(true);
    try {
      // Mock data - replace with actual API call
      const mockExams = [
      {
        _id: '1',
        name: 'Mid Term Examination 2024',
        examType: 'Mid Term',
        term: 'TERM 1',
        startDate: '2024-03-15',
        endDate: '2024-03-25',
        status: 'upcoming',
        subjects: [
          {
            name: 'Mathematics',
            examDate: '2024-03-15',
            startTime: '09:00',
            endTime: '12:00',
            totalMarks: 100,
            passingMarks: 33,
            syllabus: ['Algebra', 'Geometry', 'Trigonometry']
          },
          {
            name: 'Science',
            examDate: '2024-03-17',
            startTime: '09:00',
            endTime: '12:00',
            totalMarks: 100,
            passingMarks: 33,
            syllabus: ['Physics', 'Chemistry', 'Biology']
          },
          {
            name: 'English',
            examDate: '2024-03-19',
            startTime: '09:00',
            endTime: '12:00',
            totalMarks: 100,
            passingMarks: 33,
            syllabus: ['Grammar', 'Literature', 'Writing']
          }
        ]
      },
      {
        _id: '2',
        name: 'Unit Test 1',
        examType: 'Unit Test',
        term: 'TERM 1',
        startDate: '2024-02-10',
        endDate: '2024-02-15',
        status: 'completed',
        results: {
          totalMarks: 300,
          obtainedMarks: 245,
          percentage: 81.67,
          grade: 'A',
          rank: 5
        },
        subjects: [
          {
            name: 'Mathematics',
            examDate: '2024-02-10',
            totalMarks: 100,
            obtainedMarks: 85,
            grade: 'A'
          },
          {
            name: 'Science',
            examDate: '2024-02-12',
            totalMarks: 100,
            obtainedMarks: 78,
            grade: 'B+'
          },
          {
            name: 'English',
            examDate: '2024-02-14',
            totalMarks: 100,
            obtainedMarks: 82,
            grade: 'A'
          }
        ]
      }
    ];
    setExams(mockExams);
    } catch (error) {
      console.error('Error fetching exams:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchNotifications = async () => {
    // Mock notifications - replace with actual API call
    const mockNotifications = [
      {
        id: 1,
        type: 'exam_reminder',
        title: 'Exam Tomorrow',
        message: 'Mathematics exam is scheduled for tomorrow at 9:00 AM',
        time: moment().subtract(1, 'hour').toISOString(),
        read: false,
        priority: 'high'
      },
      {
        id: 2,
        type: 'result_published',
        title: 'Results Published',
        message: 'Your Unit Test results are now available',
        time: moment().subtract(2, 'days').toISOString(),
        read: false,
        priority: 'medium'
      },
      {
        id: 3,
        type: 'admit_card',
        title: 'Admit Card Available',
        message: 'Download your admit card for Mid Term Examination',
        time: moment().subtract(3, 'days').toISOString(),
        read: true,
        priority: 'medium'
      }
    ];
    setNotifications(mockNotifications);
  };

  const getExamStatus = (exam) => {
    const now = new Date();
    const startDate = new Date(exam.startDate);
    const endDate = new Date(exam.endDate);

    if (startDate > now) return 'upcoming';
    if (startDate <= now && endDate >= now) return 'active';
    return 'completed';
  };

  // Enhanced filtering
  const filteredExams = exams.filter(exam => {
    const matchesSearch = exam.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         exam.subjects?.some(subject =>
                           subject.name.toLowerCase().includes(searchTerm.toLowerCase())
                         );
    const matchesSubject = filterSubject === 'all' ||
                          exam.subjects?.some(subject => subject.name === filterSubject);
    return matchesSearch && matchesSubject;
  });

  const upcomingExams = filteredExams.filter(exam => getExamStatus(exam) === 'upcoming');
  const activeExams = filteredExams.filter(exam => getExamStatus(exam) === 'active');
  const completedExams = filteredExams.filter(exam => getExamStatus(exam) === 'completed');

  const formatDate = (dateString) => {
    return moment(dateString).format('dddd, MMMM Do YYYY');
  };

  const formatTime = (timeString) => {
    return moment(timeString, 'HH:mm').format('h:mm A');
  };

  const getDaysUntilExam = (examDate) => {
    return moment(examDate).diff(moment(), 'days');
  };

  const getTimeUntilExam = (examDate, examTime) => {
    const examDateTime = moment(`${examDate} ${examTime}`, 'YYYY-MM-DD HH:mm');
    const now = moment();

    if (examDateTime.isBefore(now)) return 'Exam completed';

    const duration = moment.duration(examDateTime.diff(now));
    const days = Math.floor(duration.asDays());
    const hours = duration.hours();
    const minutes = duration.minutes();

    if (days > 0) return `${days} day${days > 1 ? 's' : ''} left`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} left`;
    return `${minutes} minute${minutes > 1 ? 's' : ''} left`;
  };

  const markNotificationAsRead = (notificationId) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'exam_reminder': return <FiClock className="w-4 h-4 text-orange-500" />;
      case 'result_published': return <FiAward className="w-4 h-4 text-green-500" />;
      case 'admit_card': return <FiDownload className="w-4 h-4 text-blue-500" />;
      default: return <FiBell className="w-4 h-4 text-gray-500" />;
    }
  };

  const getGradeColor = (grade) => {
    switch (grade?.toUpperCase()) {
      case 'A+': case 'A': return 'text-green-600 bg-green-100';
      case 'B+': case 'B': return 'text-blue-600 bg-blue-100';
      case 'C+': case 'C': return 'text-yellow-600 bg-yellow-100';
      case 'D': return 'text-orange-600 bg-orange-100';
      case 'F': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming': return 'text-blue-600 bg-blue-100';
      case 'active': return 'text-green-600 bg-green-100';
      case 'completed': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const unreadNotifications = notifications.filter(n => !n.read).length;
  const allSubjects = [...new Set(exams.flatMap(exam => exam.subjects?.map(s => s.name) || []))];

  const refreshData = async () => {
    setIsLoading(true);
    await Promise.all([fetchStudentExams(), fetchNotifications()]);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Enhanced Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">My Exams</h1>
              <p className="text-gray-600">Track your examination schedule and results</p>
            </div>

            <div className="flex items-center gap-3">
              {/* Refresh Button */}
              <button
                onClick={refreshData}
                disabled={isLoading}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <FiRefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
              </button>

              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors relative"
                >
                  <FiBell className="w-5 h-5" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {unreadNotifications}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                <AnimatePresence>
                  {showNotifications && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
                    >
                      <div className="p-4 border-b border-gray-200">
                        <h3 className="font-semibold text-gray-900">Notifications</h3>
                      </div>
                      <div className="max-h-64 overflow-y-auto">
                        {notifications.length > 0 ? (
                          notifications.map(notification => (
                            <div
                              key={notification.id}
                              className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                                !notification.read ? 'bg-blue-50' : ''
                              }`}
                              onClick={() => markNotificationAsRead(notification.id)}
                            >
                              <div className="flex items-start gap-3">
                                {getNotificationIcon(notification.type)}
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-gray-900 text-sm">{notification.title}</p>
                                  <p className="text-gray-600 text-sm mt-1">{notification.message}</p>
                                  <p className="text-gray-400 text-xs mt-2">
                                    {moment(notification.time).fromNow()}
                                  </p>
                                </div>
                                {!notification.read && (
                                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                )}
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="p-8 text-center text-gray-500">
                            <FiBell className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                            <p>No notifications</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search exams or subjects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Subjects</option>
              {allSubjects.map(subject => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>

            <div className="flex border border-gray-300 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode('cards')}
                className={`px-3 py-2 ${viewMode === 'cards' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
              >
                Cards
              </button>
              <button
                onClick={() => setViewMode('timeline')}
                className={`px-3 py-2 ${viewMode === 'timeline' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
              >
                Timeline
              </button>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-4">
          <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
            {[
              { id: 'upcoming', label: 'Upcoming', count: upcomingExams.length },
              { id: 'active', label: 'Active', count: activeExams.length },
              { id: 'completed', label: 'Results', count: completedExams.length }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                    activeTab === tab.id ? 'bg-blue-100 text-blue-600' : 'bg-gray-200 text-gray-600'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-6">
        <AnimatePresence mode="wait">
          {activeTab === 'upcoming' && (
            <motion.div
              key="upcoming"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              {upcomingExams.length > 0 ? (
                upcomingExams.map(exam => (
                  <UpcomingExamCard 
                    key={exam._id} 
                    exam={exam} 
                    currentColor={currentColor}
                    onViewDetails={setSelectedExam}
                  />
                ))
              ) : (
                <EmptyState 
                  icon={FiCalendar}
                  title="No Upcoming Exams"
                  description="You don't have any exams scheduled at the moment."
                />
              )}
            </motion.div>
          )}

          {activeTab === 'active' && (
            <motion.div
              key="active"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              {activeExams.length > 0 ? (
                activeExams.map(exam => (
                  <ActiveExamCard 
                    key={exam._id} 
                    exam={exam} 
                    currentColor={currentColor}
                  />
                ))
              ) : (
                <EmptyState 
                  icon={FiClock}
                  title="No Active Exams"
                  description="No exams are currently in progress."
                />
              )}
            </motion.div>
          )}

          {activeTab === 'completed' && (
            <motion.div
              key="completed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              {completedExams.length > 0 ? (
                completedExams.map(exam => (
                  <CompletedExamCard 
                    key={exam._id} 
                    exam={exam} 
                    currentColor={currentColor}
                  />
                ))
              ) : (
                <EmptyState 
                  icon={FiAward}
                  title="No Results Available"
                  description="Your exam results will appear here once they're published."
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Exam Details Modal */}
      <AnimatePresence>
        {selectedExam && (
          <ExamDetailsModal 
            exam={selectedExam} 
            onClose={() => setSelectedExam(null)}
            currentColor={currentColor}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// Upcoming Exam Card Component
const UpcomingExamCard = ({ exam, currentColor, onViewDetails }) => {
  const nextSubject = exam.subjects.find(subject => {
    const examDate = new Date(subject.examDate);
    return examDate >= new Date();
  }) || exam.subjects[0];

  const daysUntil = getDaysUntilExam(nextSubject.examDate);

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 mb-1">{exam.name}</h3>
          <p className="text-sm text-gray-600">{exam.examType} • {exam.term}</p>
        </div>
        <div className="text-right">
          <div className={`px-3 py-1 rounded-full text-xs font-medium ${
            daysUntil <= 3 ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
          }`}>
            {daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `${daysUntil} days`}
          </div>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-4 mb-4">
        <div className="flex items-center mb-2">
          <FiBookOpen className="text-blue-500 mr-2" />
          <span className="font-medium text-gray-900">Next: {nextSubject.name}</span>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Date:</span>
            <p className="font-medium">{formatDate(nextSubject.examDate)}</p>
          </div>
          <div>
            <span className="text-gray-500">Time:</span>
            <p className="font-medium">{formatTime(nextSubject.startTime)} - {formatTime(nextSubject.endTime)}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          {exam.subjects.length} subject(s)
        </div>
        <button
          onClick={() => onViewDetails(exam)}
          style={{ color: currentColor }}
          className="text-sm font-medium hover:underline"
        >
          View Schedule →
        </button>
      </div>
    </motion.div>
  );
};

// Helper function for getDaysUntilExam
const getDaysUntilExam = (examDate) => {
  const now = new Date();
  const exam = new Date(examDate);
  const diffTime = exam - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

// Helper function for formatDate
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });
};

// Helper function for formatTime
const formatTime = (timeString) => {
  return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
};

// Active Exam Card Component
const ActiveExamCard = ({ exam, currentColor }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl border border-green-200 p-6"
    >
      <div className="flex items-center mb-4">
        <div className="w-3 h-3 bg-green-500 rounded-full mr-3 animate-pulse"></div>
        <h3 className="font-semibold text-gray-900">{exam.name}</h3>
      </div>

      <div className="space-y-3">
        {exam.subjects.map((subject, index) => (
          <div key={index} className="bg-white rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="font-medium text-gray-900">{subject.name}</span>
              <span className="text-sm text-gray-600">{formatDate(subject.examDate)}</span>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

// Completed Exam Card Component
const CompletedExamCard = ({ exam, currentColor }) => {
  const getGradeColor = (grade) => {
    if (grade === 'A' || grade === 'A+') return 'text-green-600 bg-green-100';
    if (grade === 'B' || grade === 'B+') return 'text-blue-600 bg-blue-100';
    if (grade === 'C' || grade === 'C+') return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-semibold text-gray-900 mb-1">{exam.name}</h3>
          <p className="text-sm text-gray-600">{exam.examType} • {exam.term}</p>
        </div>
        {exam.results && (
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${getGradeColor(exam.results.grade)}`}>
            Grade {exam.results.grade}
          </div>
        )}
      </div>

      {exam.results && (
        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-gray-900">{exam.results.percentage}%</div>
              <div className="text-xs text-gray-500">Percentage</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{exam.results.obtainedMarks}</div>
              <div className="text-xs text-gray-500">Marks</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">#{exam.results.rank}</div>
              <div className="text-xs text-gray-500">Rank</div>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          {exam.subjects.length} subject(s)
        </div>
        <button
          style={{ color: currentColor }}
          className="text-sm font-medium hover:underline flex items-center"
        >
          <FiDownload className="mr-1" />
          Download Report
        </button>
      </div>
    </motion.div>
  );
};

// Empty State Component
const EmptyState = ({ icon: Icon, title, description }) => {
  return (
    <div className="text-center py-12">
      <Icon className="mx-auto text-4xl text-gray-300 mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500">{description}</p>
    </div>
  );
};

// Exam Details Modal Component
const ExamDetailsModal = ({ exam, onClose, currentColor }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%', opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: '100%', opacity: 0 }}
        className="bg-white w-full sm:w-auto sm:max-w-2xl sm:rounded-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">{exam.name}</h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              ×
            </button>
          </div>
          <p className="text-gray-600 mt-1">{exam.examType} • {exam.term}</p>
        </div>

        <div className="p-6 max-h-96 overflow-y-auto">
          <div className="space-y-4">
            {exam.subjects.map((subject, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-3">{subject.name}</h3>

                <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                  <div>
                    <span className="text-gray-500">Date:</span>
                    <p className="font-medium">{formatDate(subject.examDate)}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Time:</span>
                    <p className="font-medium">{formatTime(subject.startTime)} - {formatTime(subject.endTime)}</p>
                  </div>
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
                  <div>
                    <span className="text-gray-500 text-sm">Syllabus:</span>
                    <div className="flex flex-wrap gap-2 mt-1">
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
        </div>
      </motion.div>
    </motion.div>
  );
};

export default StudentExamDashboard;
