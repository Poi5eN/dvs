import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiCalendar,
  FiClock,
  FiBookOpen,
  FiTrendingUp,
  FiAward,
  FiUser,
  FiDownload,
  FiEye,
  FiChevronRight,
  FiBell,
  FiRefreshCw,
  FiFilter,
  FiSearch,
  FiBarChart3,
  FiTarget,
  FiStar,
  FiCheckCircle,
  FiAlertCircle,
  FiMapPin,
  FiPhone,
  FiMail
} from 'react-icons/fi';
import { useStateContext } from '../../contexts/ContextProvider';
import moment from 'moment';

const ParentExamView = () => {
  const { currentColor, screenSize } = useStateContext();
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [exams, setExams] = useState([]);
  const [activeTab, setActiveTab] = useState('schedule');
  const [notifications, setNotifications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [performanceData, setPerformanceData] = useState({});

  const isMobile = screenSize <= 768;

  useEffect(() => {
    fetchChildrenData();
    fetchNotifications();
  }, []);

  useEffect(() => {
    if (selectedChild) {
      fetchChildExams(selectedChild._id);
      fetchPerformanceData(selectedChild._id);
    }
  }, [selectedChild]);

  const fetchChildrenData = async () => {
    // Mock data - replace with actual API call
    const mockChildren = [
      {
        _id: '1',
        name: 'Aarav Sharma',
        class: 'Class 10',
        section: 'A',
        rollNumber: '15',
        profileImage: '/api/placeholder/100/100'
      },
      {
        _id: '2',
        name: 'Priya Sharma',
        class: 'Class 8',
        section: 'B',
        rollNumber: '22',
        profileImage: '/api/placeholder/100/100'
      }
    ];
    setChildren(mockChildren);
    if (mockChildren.length > 0) {
      setSelectedChild(mockChildren[0]);
    }
  };

  const fetchChildExams = async (childId) => {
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
            passingMarks: 33
          },
          {
            name: 'Science',
            examDate: '2024-03-17',
            startTime: '09:00',
            endTime: '12:00',
            totalMarks: 100,
            passingMarks: 33
          },
          {
            name: 'English',
            examDate: '2024-03-19',
            startTime: '09:00',
            endTime: '12:00',
            totalMarks: 100,
            passingMarks: 33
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
          rank: 5,
          classAverage: 75.2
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
        priority: 'high',
        childId: '1'
      },
      {
        id: 2,
        type: 'result_published',
        title: 'Results Available',
        message: 'Unit Test results for Priya are now available',
        time: moment().subtract(2, 'days').toISOString(),
        read: false,
        priority: 'medium',
        childId: '2'
      },
      {
        id: 3,
        type: 'admit_card',
        title: 'Admit Card Ready',
        message: 'Download admit card for Mid Term Examination',
        time: moment().subtract(3, 'days').toISOString(),
        read: true,
        priority: 'medium',
        childId: '1'
      }
    ];
    setNotifications(mockNotifications);
  };

  const fetchPerformanceData = async (childId) => {
    // Mock performance data - replace with actual API call
    const mockPerformance = {
      overallGrade: 'A',
      averagePercentage: 85.5,
      rank: 5,
      totalStudents: 45,
      subjectWisePerformance: [
        { subject: 'Mathematics', percentage: 88, grade: 'A', trend: 'up' },
        { subject: 'Science', percentage: 85, grade: 'A', trend: 'stable' },
        { subject: 'English', percentage: 83, grade: 'A', trend: 'up' },
        { subject: 'History', percentage: 87, grade: 'A', trend: 'down' }
      ],
      recentExams: [
        { name: 'Unit Test 3', percentage: 89, grade: 'A', date: '2024-02-15' },
        { name: 'Weekly Test', percentage: 82, grade: 'A', date: '2024-02-08' },
        { name: 'Monthly Test', percentage: 85, grade: 'A', date: '2024-01-30' }
      ]
    };
    setPerformanceData(mockPerformance);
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
    const matchesStatus = filterStatus === 'all' || getExamStatus(exam) === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const upcomingExams = filteredExams.filter(exam => getExamStatus(exam) === 'upcoming');
  const activeExams = filteredExams.filter(exam => getExamStatus(exam) === 'active');
  const completedExams = filteredExams.filter(exam => getExamStatus(exam) === 'completed');

  const formatDate = (dateString) => {
    return moment(dateString).format('ddd, MMM DD');
  };

  const formatTime = (timeString) => {
    return moment(timeString, 'HH:mm').format('h:mm A');
  };

  const getDaysUntilExam = (examDate) => {
    return moment(examDate).diff(moment(), 'days');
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

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return <FiTrendingUp className="w-4 h-4 text-green-500" />;
      case 'down': return <FiTrendingUp className="w-4 h-4 text-red-500 transform rotate-180" />;
      default: return <FiTarget className="w-4 h-4 text-gray-500" />;
    }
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

  const unreadNotifications = notifications.filter(n => !n.read && (!selectedChild || n.childId === selectedChild._id)).length;

  const refreshData = async () => {
    setIsLoading(true);
    await Promise.all([
      fetchChildrenData(),
      fetchNotifications(),
      selectedChild ? fetchChildExams(selectedChild._id) : Promise.resolve(),
      selectedChild ? fetchPerformanceData(selectedChild._id) : Promise.resolve()
    ]);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-4 py-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Child's Exams</h1>
          <p className="text-gray-600">Monitor your child's examination schedule and performance</p>
        </div>
      </div>

      {/* Child Selection */}
      {children.length > 1 && (
        <div className="bg-white border-b border-gray-200">
          <div className="px-4 py-4">
            <div className="flex space-x-3 overflow-x-auto">
              {children.map(child => (
                <motion.button
                  key={child._id}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedChild(child)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl border-2 transition-all duration-200 whitespace-nowrap ${
                    selectedChild?._id === child._id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                    <FiUser className="text-gray-600" />
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-gray-900">{child.name}</div>
                    <div className="text-sm text-gray-500">{child.class} - {child.section}</div>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      )}

      {selectedChild && (
        <>
          {/* Child Info Card */}
          <div className="px-4 py-6">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl text-white p-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <FiUser className="text-2xl" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold">{selectedChild.name}</h2>
                  <p className="text-blue-100">{selectedChild.class} - Section {selectedChild.section}</p>
                  <p className="text-blue-100">Roll No: {selectedChild.rollNumber}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="px-4">
            <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
              {[
                { id: 'schedule', label: 'Exam Schedule', count: upcomingExams.length },
                { id: 'results', label: 'Results', count: completedExams.length }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 py-3 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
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

          {/* Content */}
          <div className="px-4 py-6">
            <AnimatePresence mode="wait">
              {activeTab === 'schedule' && (
                <motion.div
                  key="schedule"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-4"
                >
                  {upcomingExams.length > 0 ? (
                    upcomingExams.map(exam => (
                      <ExamScheduleCard 
                        key={exam._id} 
                        exam={exam} 
                        currentColor={currentColor}
                      />
                    ))
                  ) : (
                    <EmptyState 
                      icon={FiCalendar}
                      title="No Upcoming Exams"
                      description="Your child doesn't have any exams scheduled at the moment."
                    />
                  )}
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
                  {completedExams.length > 0 ? (
                    completedExams.map(exam => (
                      <ExamResultCard 
                        key={exam._id} 
                        exam={exam} 
                        currentColor={currentColor}
                      />
                    ))
                  ) : (
                    <EmptyState 
                      icon={FiAward}
                      title="No Results Available"
                      description="Exam results will appear here once they're published."
                    />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </>
      )}
    </div>
  );
};

// Exam Schedule Card Component
const ExamScheduleCard = ({ exam, currentColor }) => {
  const [expanded, setExpanded] = useState(false);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getDaysUntilExam = (examDate) => {
    const now = new Date();
    const exam = new Date(examDate);
    const diffTime = exam - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const nextSubject = exam.subjects.find(subject => {
    const examDate = new Date(subject.examDate);
    return examDate >= new Date();
  }) || exam.subjects[0];

  const daysUntil = getDaysUntilExam(nextSubject.examDate);

  return (
    <motion.div
      layout
      className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
    >
      <div className="p-6">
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

        <div className="bg-blue-50 rounded-lg p-4 mb-4">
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

        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
        >
          <span>View Full Schedule ({exam.subjects.length} subjects)</span>
          <motion.div
            animate={{ rotate: expanded ? 90 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <FiChevronRight />
          </motion.div>
        </button>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-gray-100 overflow-hidden"
          >
            <div className="p-6 pt-4 space-y-3">
              {exam.subjects.map((subject, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900">{subject.name}</span>
                    <span className="text-sm text-gray-600">{formatDate(subject.examDate)}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                    <div>Time: {formatTime(subject.startTime)} - {formatTime(subject.endTime)}</div>
                    <div>Marks: {subject.totalMarks} (Pass: {subject.passingMarks})</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// Exam Result Card Component
const ExamResultCard = ({ exam, currentColor }) => {
  const [expanded, setExpanded] = useState(false);

  const getGradeColor = (grade) => {
    if (grade === 'A' || grade === 'A+') return 'text-green-600 bg-green-100';
    if (grade === 'B' || grade === 'B+') return 'text-blue-600 bg-blue-100';
    if (grade === 'C' || grade === 'C+') return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getPerformanceColor = (percentage) => {
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 75) return 'text-blue-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <motion.div
      layout
      className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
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
          <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-4 mb-4">
            <div className="grid grid-cols-2 gap-4 mb-3">
              <div className="text-center">
                <div className={`text-2xl font-bold ${getPerformanceColor(exam.results.percentage)}`}>
                  {exam.results.percentage}%
                </div>
                <div className="text-xs text-gray-500">Percentage</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">#{exam.results.rank}</div>
                <div className="text-xs text-gray-500">Class Rank</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Marks Obtained:</span>
                <p className="font-medium">{exam.results.obtainedMarks}/{exam.results.totalMarks}</p>
              </div>
              <div>
                <span className="text-gray-500">Class Average:</span>
                <p className="font-medium">{exam.results.classAverage}%</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
          >
            <span>Subject-wise Results</span>
            <motion.div
              animate={{ rotate: expanded ? 90 : 0 }}
              transition={{ duration: 0.2 }}
              className="ml-1"
            >
              <FiChevronRight />
            </motion.div>
          </button>

          <button
            style={{ color: currentColor }}
            className="text-sm font-medium hover:underline flex items-center"
          >
            <FiDownload className="mr-1" />
            Download Report
          </button>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-gray-100 overflow-hidden"
          >
            <div className="p-6 pt-4 space-y-3">
              {exam.subjects.map((subject, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900">{subject.name}</span>
                    <div className={`px-2 py-1 rounded text-xs font-medium ${getGradeColor(subject.grade)}`}>
                      {subject.grade}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                    <div>Marks: {subject.obtainedMarks}/{subject.totalMarks}</div>
                    <div>Percentage: {((subject.obtainedMarks / subject.totalMarks) * 100).toFixed(1)}%</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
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

export default ParentExamView;
