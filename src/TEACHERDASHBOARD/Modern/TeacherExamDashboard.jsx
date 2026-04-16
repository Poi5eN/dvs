import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FiPlus,
  FiEdit3,
  FiEye,
  FiUsers,
  FiCalendar,
  FiBookOpen,
  FiBarChart2,
  FiCheckCircle,
  FiAlertCircle,
  FiAward,
  FiSearch,
  FiRefreshCw,
  FiTarget,
  FiGrid,
  FiList
} from 'react-icons/fi';
import { useStateContext } from '../../contexts/ContextProvider';
import { Link } from 'react-router-dom';
import moment from 'moment';
import axios from 'axios';
import { API_CONFIG } from '../../config/apiConfig';

const TeacherExamDashboard = () => {
  const { currentColor, screenSize } = useStateContext();
  const user = JSON.parse(localStorage.getItem('user'));
  const authToken = localStorage.getItem('token');
  const [exams, setExams] = useState([]);
  const [selectedClass, setSelectedClass] = useState('all');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('cards');
  const [isLoading, setIsLoading] = useState(false);
  const [quickStats, setQuickStats] = useState({});
  
  const isMobile = screenSize <= 768;

  useEffect(() => {
    fetchTeacherExams();
  }, []);

  useEffect(() => {
    fetchQuickStats();
  }, [exams]);

  const fetchTeacherExams = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(
        `${API_CONFIG.API_URL}/exam/exams?className=${user?.classTeacher}&section=${user?.section}`,
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      if (response.data?.success) {
        const examsData = response.data.exams || [];

        // Process exams to add status and progress
        const processedExams = examsData.map(exam => {
          const now = moment();
          const startDate = moment(exam.startDate, 'DD-MM-YYYY');
          const endDate = moment(exam.endDate, 'DD-MM-YYYY');

          let status = 'upcoming';
          if (startDate.isValid() && endDate.isValid()) {
            if (now.isSameOrAfter(startDate) && now.isSameOrBefore(endDate)) {
              status = 'active';
            } else if (now.isAfter(endDate)) {
              status = 'completed';
            }
          }

          const totalStudents = exam.totalStudents || 0;
          const marksEntered = exam.marksEntered || 0;
          const progress = marksEntered > 0 ? Math.round((marksEntered / totalStudents) * 100) : 0;

          return {
            ...exam,
            status,
            progress,
            totalStudents,
            marksEntered,
            classes: Array.isArray(exam.classNames) ? exam.classNames : [],
            subjects: Array.isArray(exam.subjects) ? exam.subjects : []
          };
        });

        setExams(processedExams);
      }
    } catch (error) {
      console.error('Error fetching exams:', error);
      // Fallback to empty array on error
      setExams([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchQuickStats = async () => {
    try {
      // Fetch students count for teacher's class
      const studentsResponse = await axios.get(
        `${API_CONFIG.API_URL}/adminRoute/students?className=${user?.classTeacher}&section=${user?.section}`,
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      const totalStudents = studentsResponse.data?.students?.data?.length || 0;

      // Calculate stats from exams data
      const totalExams = exams.length;
      const upcomingExams = exams.filter(exam => exam.status === 'upcoming').length;
      const activeExams = exams.filter(exam => exam.status === 'active').length;
      const completedExams = exams.filter(exam => exam.status === 'completed').length;
      const pendingMarks = exams.reduce((total, exam) => total + (exam.totalStudents - exam.marksEntered), 0);

      // Calculate average performance from completed exams
      const completedExamsWithMarks = exams.filter(exam => exam.status === 'completed' && exam.averageMarks);
      const averagePerformance = completedExamsWithMarks.length > 0
        ? completedExamsWithMarks.reduce((sum, exam) => sum + exam.averageMarks, 0) / completedExamsWithMarks.length
        : 0;

      const stats = {
        totalExams,
        upcomingExams,
        activeExams,
        completedExams,
        totalStudents,
        pendingMarks,
        averagePerformance: Math.round(averagePerformance * 10) / 10,
        recentActivity: exams.slice(0, 3).map(exam => ({
          action: exam.status === 'completed' ? 'Exam completed' : 'Exam created',
          exam: exam.name || 'Unnamed Exam',
          time: moment(exam.createdAt).fromNow()
        }))
      };

      setQuickStats(stats);
    } catch (error) {
      console.error('Error fetching quick stats:', error);
      // Set default stats on error
      setQuickStats({
        totalExams: 0,
        upcomingExams: 0,
        activeExams: 0,
        completedExams: 0,
        totalStudents: 0,
        pendingMarks: 0,
        averagePerformance: 0,
        recentActivity: []
      });
    }
  };

  const getExamStatus = (exam) => {
    const now = moment();
    const startDate = moment(exam.startDate, 'DD-MM-YYYY');
    const endDate = moment(exam.endDate, 'DD-MM-YYYY');

    if (startDate.isAfter(now)) return 'upcoming';
    if (startDate.isSameOrBefore(now) && endDate.isSameOrAfter(now)) return 'active';
    return 'completed';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming': return 'text-blue-600 bg-blue-100';
      case 'active': return 'text-green-600 bg-green-100';
      case 'completed': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const filteredExams = exams.filter(exam => {
    const matchesSearch = exam.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (Array.isArray(exam.subjects) && exam.subjects.some(subject => {
                           const subjectName = typeof subject === 'string' ? subject : subject?.name;
                           return subjectName && typeof subjectName === 'string' && subjectName.toLowerCase().includes(searchTerm.toLowerCase());
                         }));
    const matchesClass = selectedClass === 'all' || (Array.isArray(exam.classes) && exam.classes.includes(selectedClass));
    const matchesSubject = selectedSubject === 'all' || (Array.isArray(exam.subjects) && exam.subjects.some(subject => {
      const subjectName = typeof subject === 'string' ? subject : subject?.name;
      return subjectName && typeof subjectName === 'string' && subjectName === selectedSubject;
    }));
    return matchesSearch && matchesClass && matchesSubject;
  });

  const upcomingExams = filteredExams.filter(exam => getExamStatus(exam) === 'upcoming');
  const activeExams = filteredExams.filter(exam => getExamStatus(exam) === 'active');
  const completedExams = filteredExams.filter(exam => getExamStatus(exam) === 'completed');

  const quickActions = [
    {
      title: 'Create New Exam',
      description: 'Set up a new examination',
      icon: <FiPlus className="w-6 h-6" />,
      color: 'bg-blue-500',
      link: '/teacher/create-exam'
    },
    {
      title: 'Enter Marks',
      description: 'Add student marks',
      icon: <FiEdit3 className="w-6 h-6" />,
      color: 'bg-green-500',
      link: '/teacher/allotmaks'
    },
    {
      title: 'Generate Reports',
      description: 'Create report cards',
      icon: <FiBarChart2 className="w-6 h-6" />,
      color: 'bg-purple-500',
      link: '/teacher/generate-report'
    },
    {
      title: 'View Results',
      description: 'Check exam results',
      icon: <FiAward className="w-6 h-6" />,
      color: 'bg-orange-500',
      link: '/teacher/view-results'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Clean Header without duplicate breadcrumbs */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">Exam Dashboard</h1>
              <p className="text-gray-600">Manage your examinations and track student performance</p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={fetchTeacherExams}
                disabled={isLoading}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                title="Refresh"
              >
                <FiRefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
              </button>

              <Link
                to="/teacher/create-exam"
                style={{ backgroundColor: currentColor }}
                className="flex items-center px-4 py-2 text-white rounded-lg hover:opacity-90 transition-opacity shadow-sm"
              >
                <FiPlus className="mr-2 w-4 h-4" />
                Create Exam
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search exams or subjects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent min-w-[140px]"
              >
                <option value="all">All Classes</option>
                <option value="Class 10A">Class 10A</option>
                <option value="Class 10B">Class 10B</option>
                <option value="Class 9A">Class 9A</option>
                <option value="Class 8A">Class 8A</option>
                <option value="Class 8B">Class 8B</option>
                <option value="IV">IV</option>
              </select>

              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent min-w-[140px]"
              >
                <option value="all">All Subjects</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Science">Science</option>
                <option value="English">English</option>
                <option value="History">History</option>
                <option value="HINDI">HINDI</option>
                <option value="MATHS">MATHS</option>
              </select>

              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`flex items-center px-3 py-2.5 transition-colors ${
                    viewMode === 'cards'
                      ? 'bg-blue-500 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <FiGrid className="w-4 h-4 mr-1" />
                  Cards
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`flex items-center px-3 py-2.5 transition-colors ${
                    viewMode === 'list'
                      ? 'bg-blue-500 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <FiList className="w-4 h-4 mr-1" />
                  List
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Exams</p>
                <p className="text-2xl font-bold text-gray-900">{quickStats.totalExams || 0}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <FiBookOpen className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Active Exams</p>
                <p className="text-2xl font-bold text-green-600">{quickStats.activeExams || 0}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <FiCheckCircle className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Students</p>
                <p className="text-2xl font-bold text-purple-600">{quickStats.totalStudents || 0}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <FiUsers className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Pending Marks</p>
                <p className="text-2xl font-bold text-orange-600">{quickStats.pendingMarks || 0}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <FiAlertCircle className="w-5 h-5 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-5">Quick Actions</h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <Link
                key={index}
                to={action.link}
                className="flex flex-col items-center p-5 rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all duration-200 group bg-gray-50 hover:bg-white"
              >
                <div className={`p-4 rounded-full ${action.color} text-white mb-4 group-hover:scale-110 transition-transform shadow-sm`}>
                  {action.icon}
                </div>
                <h4 className="font-medium text-gray-900 text-center text-sm mb-1">{action.title}</h4>
                <p className="text-xs text-gray-600 text-center leading-relaxed">{action.description}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Exam Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Exams</h3>
            <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
              {[
                { id: 'upcoming', label: 'Upcoming', count: upcomingExams.length, color: 'text-blue-600' },
                { id: 'active', label: 'Active', count: activeExams.length, color: 'text-green-600' },
                { id: 'completed', label: 'Completed', count: completedExams.length, color: 'text-gray-600' }
              ].map(tab => (
                <button
                  key={tab.id}
                  className={`flex-1 py-3 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                    tab.id === 'upcoming' // Default to upcoming
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <span className="flex items-center justify-center">
                    {tab.label}
                    {tab.count > 0 && (
                      <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium ${
                        tab.id === 'upcoming' ? 'bg-blue-100 text-blue-600' : 'bg-gray-200 text-gray-600'
                      }`}>
                        {tab.count}
                      </span>
                    )}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Exam Content */}
          <div className="p-6">
            {viewMode === 'cards' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredExams.map((exam) => {
                  const status = getExamStatus(exam);
                  const startMoment = moment(exam.startDate, 'DD-MM-YYYY');
                  const endMoment = moment(exam.endDate, 'DD-MM-YYYY');

                  return (
                    <motion.div
                      key={exam._id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-all duration-200"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-1">{exam.name}</h3>
                          <p className="text-sm text-gray-600">{exam.examType} • {exam.term}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </span>
                      </div>

                      <div className="space-y-3 mb-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <FiCalendar className="w-4 h-4 mr-2" />
                          {startMoment.format('MMM DD')} - {endMoment.format('MMM DD, YYYY')}
                        </div>

                        <div className="flex items-center text-sm text-gray-600">
                          <FiUsers className="w-4 h-4 mr-2" />
                          {exam.totalStudents} students • {exam.classes.join(', ') || 'No classes'}
                        </div>

                        <div className="flex items-center text-sm text-gray-600">
                          <FiBookOpen className="w-4 h-4 mr-2" />
                          {exam.subjects.map(sub => typeof sub === 'string' ? sub : sub?.name || 'Unknown').join(', ') || 'No subjects'}
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mb-4">
                        <div className="flex justify-between text-sm text-gray-600 mb-1">
                          <span>Marks Entry Progress</span>
                          <span>{exam.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(exam.progress)}`}
                            style={{ width: `${exam.progress}%` }}
                          ></div>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {exam.marksEntered} of {exam.totalStudents} students completed
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        <Link
                          to={`/teacher/exam/${exam._id}`}
                          className="flex-1 flex items-center justify-center px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                        >
                          <FiEye className="w-4 h-4 mr-1" />
                          View
                        </Link>

                        {status !== 'completed' && (
                          <Link
                            to={`/teacher/exam/${exam._id}/edit`}
                            className="flex-1 flex items-center justify-center px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                          >
                            <FiEdit3 className="w-4 h-4 mr-1" />
                            Edit
                          </Link>
                        )}

                        {exam.progress < 100 && (
                          <Link
                            to={`/teacher/exam/${exam._id}/marks`}
                            style={{ backgroundColor: currentColor }}
                            className="flex-1 flex items-center justify-center px-3 py-2 text-white rounded-lg hover:opacity-90 transition-opacity text-sm"
                          >
                            <FiEdit3 className="w-4 h-4 mr-1" />
                            Marks
                          </Link>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Exam</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Classes</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredExams.map((exam) => {
                      const status = getExamStatus(exam);
                      const startMoment = moment(exam.startDate, 'DD-MM-YYYY');
                      const endMoment = moment(exam.endDate, 'DD-MM-YYYY');

                      return (
                        <tr key={exam._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{exam.name}</div>
                              <div className="text-sm text-gray-500">{exam.examType} • {exam.term}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {startMoment.format('MMM DD')} - {endMoment.format('MMM DD')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {exam.classes.join(', ') || 'No classes'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                                <div
                                  className={`h-2 rounded-full ${getProgressColor(exam.progress)}`}
                                  style={{ width: `${exam.progress}%` }}
                                ></div>
                              </div>
                              <span className="text-sm text-gray-600">{exam.progress}%</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex gap-2">
                              <Link
                                to={`/teacher/exam/${exam._id}`}
                                className="text-blue-600 hover:text-blue-900"
                              >
                                <FiEye className="w-4 h-4" />
                              </Link>
                              {status !== 'completed' && (
                                <Link
                                  to={`/teacher/exam/${exam._id}/edit`}
                                  className="text-gray-600 hover:text-gray-900"
                                >
                                  <FiEdit3 className="w-4 h-4" />
                                </Link>
                              )}
                              {exam.progress < 100 && (
                                <Link
                                  to={`/teacher/exam/${exam._id}/marks`}
                                  className="text-green-600 hover:text-green-900"
                                >
                                  <FiTarget className="w-4 h-4" />
                                </Link>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {filteredExams.length === 0 && (
              <div className="text-center py-12">
                <FiBookOpen className="mx-auto text-6xl text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No exams found</h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm ? 'Try adjusting your search terms' : 'Create your first exam to get started'}
                </p>
                <Link
                  to="/teacher/create-exam"
                  style={{ backgroundColor: currentColor }}
                  className="inline-flex items-center px-4 py-2 text-white rounded-lg hover:opacity-90 transition-opacity"
                >
                  <FiPlus className="mr-2" />
                  Create Exam
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherExamDashboard;