import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiPlus,
  FiSearch,
  FiFilter,
  FiCalendar,
  FiUsers,
  FiBookOpen,
  FiEdit3,
  FiTrash2,
  FiEye,
  FiDownload,
  FiMoreVertical,
  FiGrid,
  FiList,
  FiRefreshCw,
  FiSettings,
  FiBarChart3,
  FiClock,
  FiCheckCircle,
  FiAlertCircle
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useStateContext } from '../../../contexts/ContextProvider';
import { getAdminRouteExams, deleteExam } from '../../../Network/AdminApi';
import ExamCreationWizard from './ExamCreationWizard';
import ExamCard from './ExamCard';
import moment from 'moment';

const ExamManagement = () => {
  const { currentColor, setIsLoader, screenSize } = useStateContext();
  const [exams, setExams] = useState([]);
  const [filteredExams, setFilteredExams] = useState([]);
  const [showCreateWizard, setShowCreateWizard] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterClass, setFilterClass] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [selectedExams, setSelectedExams] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    upcoming: 0,
    ongoing: 0,
    completed: 0
  });

  const isMobile = screenSize <= 768;

  useEffect(() => {
    fetchExams();
  }, []);

  useEffect(() => {
    filterAndSortExams();
  }, [exams, searchTerm, filterStatus, filterType, filterClass, sortBy, sortOrder]);

  const fetchExams = async () => {
    try {
      setIsLoader(true);
      const response = await getAdminRouteExams();
      if (response?.success) {
        setExams(response.exams || []);
        calculateStats(response.exams || []);
      }
    } catch (error) {
      console.error('Error fetching exams:', error);
      toast.error('Failed to fetch exams');
    } finally {
      setIsLoader(false);
    }
  };

  const calculateStats = (examList) => {
    const now = new Date();
    const newStats = {
      total: examList.length,
      upcoming: 0,
      ongoing: 0,
      completed: 0
    };

    examList.forEach(exam => {
      const startDate = new Date(exam.startDate);
      const endDate = new Date(exam.endDate);

      if (now < startDate) {
        newStats.upcoming++;
      } else if (now >= startDate && now <= endDate) {
        newStats.ongoing++;
      } else {
        newStats.completed++;
      }
    });

    setStats(newStats);
  };

  const getExamStatus = (exam) => {
    const now = new Date();
    const startDate = new Date(exam.startDate);
    const endDate = new Date(exam.endDate);

    if (now < startDate) return 'upcoming';
    if (now >= startDate && now <= endDate) return 'ongoing';
    return 'completed';
  };

  const filterAndSortExams = () => {
    let filtered = [...exams];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(exam =>
        exam.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exam.examType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exam.classNames?.some(className =>
          className.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(exam => getExamStatus(exam) === filterStatus);
    }

    // Type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(exam => exam.examType === filterType);
    }

    // Class filter
    if (filterClass !== 'all') {
      filtered = filtered.filter(exam =>
        exam.classNames?.includes(filterClass)
      );
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue, bValue;

      switch (sortBy) {
        case 'name':
          aValue = a.name?.toLowerCase() || '';
          bValue = b.name?.toLowerCase() || '';
          break;
        case 'date':
          aValue = new Date(a.startDate);
          bValue = new Date(b.startDate);
          break;
        case 'type':
          aValue = a.examType?.toLowerCase() || '';
          bValue = b.examType?.toLowerCase() || '';
          break;
        default:
          aValue = new Date(a.startDate);
          bValue = new Date(b.startDate);
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredExams(filtered);
  };
  const handleDeleteExam = async (examId) => {
    if (!window.confirm('Are you sure you want to delete this exam?')) return;

    try {
      setIsLoader(true);
      const response = await deleteExam(examId);
      if (response?.success) {
        toast.success('Exam deleted successfully');
        fetchExams(); // Refresh the list
      }
    } catch (error) {
      console.error('Error deleting exam:', error);
      toast.error('Failed to delete exam');
    } finally {
      setIsLoader(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedExams.length === 0) {
      toast.warning('Please select exams to delete');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete ${selectedExams.length} exam(s)?`)) return;

    try {
      setIsLoader(true);
      await Promise.all(selectedExams.map(id => deleteExam(id)));
      toast.success(`${selectedExams.length} exam(s) deleted successfully`);
      setSelectedExams([]);
      fetchExams();
    } catch (error) {
      console.error('Error deleting exams:', error);
      toast.error('Failed to delete some exams');
    } finally {
      setIsLoader(false);
    }
  };

  const toggleExamSelection = (examId) => {
    setSelectedExams(prev =>
      prev.includes(examId)
        ? prev.filter(id => id !== examId)
        : [...prev, examId]
    );
  };

  const selectAllExams = () => {
    if (selectedExams.length === filteredExams.length) {
      setSelectedExams([]);
    } else {
      setSelectedExams(filteredExams.map(exam => exam._id));
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'ongoing': return 'bg-green-100 text-green-800 border-green-200';
      case 'completed': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'upcoming': return <FiClock className="w-4 h-4" />;
      case 'ongoing': return <FiCheckCircle className="w-4 h-4" />;
      case 'completed': return <FiAlertCircle className="w-4 h-4" />;
      default: return <FiClock className="w-4 h-4" />;
    }
  };

  const examTypes = [...new Set(exams.map(exam => exam.examType).filter(Boolean))];
  const classNames = [...new Set(exams.flatMap(exam => exam.classNames || []))];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Exam Management</h1>
              <p className="text-gray-600">Create, manage, and monitor all examinations</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              {selectedExams.length > 0 && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleBulkDelete}
                  className="flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  <FiTrash2 className="mr-2" />
                  Delete Selected ({selectedExams.length})
                </motion.button>
              )}

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowCreateWizard(true)}
                style={{ backgroundColor: currentColor }}
                className="flex items-center justify-center px-6 py-3 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <FiPlus className="mr-2" />
                {isMobile ? 'Create' : 'Create New Exam'}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <motion.div
            whileHover={{ y: -2 }}
            className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Exams</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <FiBookOpen className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -2 }}
            className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Upcoming</p>
                <p className="text-2xl font-bold text-blue-600">{stats.upcoming}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <FiClock className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -2 }}
            className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Ongoing</p>
                <p className="text-2xl font-bold text-green-600">{stats.ongoing}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <FiCheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -2 }}
            className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-600">{stats.completed}</p>
              </div>
              <div className="p-3 bg-gray-100 rounded-lg">
                <FiAlertCircle className="w-6 h-6 text-gray-600" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-6">
          <div className="flex flex-col gap-4">
            {/* Search and Quick Actions */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search exams by name, type, or class..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <FiFilter className="mr-2" />
                  Filters
                </button>

                <button
                  onClick={fetchExams}
                  className="flex items-center px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <FiRefreshCw className="mr-2" />
                  Refresh
                </button>
              </div>
            </div>

            {/* Advanced Filters */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-4 border-t border-gray-200">
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    >
                      <option value="all">All Status</option>
                      <option value="upcoming">Upcoming</option>
                      <option value="ongoing">Ongoing</option>
                      <option value="completed">Completed</option>
                    </select>

                    <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    >
                      <option value="all">All Types</option>
                      {examTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>

                    <select
                      value={filterClass}
                      onChange={(e) => setFilterClass(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    >
                      <option value="all">All Classes</option>
                      {classNames.map(className => (
                        <option key={className} value={className}>{className}</option>
                      ))}
                    </select>

                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    >
                      <option value="date">Sort by Date</option>
                      <option value="name">Sort by Name</option>
                      <option value="type">Sort by Type</option>
                    </select>

                    <select
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    >
                      <option value="desc">Descending</option>
                      <option value="asc">Ascending</option>
                    </select>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* View Mode and Bulk Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-4 border-t border-gray-200">
              <div className="flex items-center gap-4">
                {filteredExams.length > 0 && (
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={selectedExams.length === filteredExams.length}
                      onChange={selectAllExams}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    Select All ({filteredExams.length})
                  </label>
                )}

                <span className="text-sm text-gray-600">
                  Showing {filteredExams.length} of {exams.length} exams
                </span>
              </div>

              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-2 text-sm ${viewMode === 'grid' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                >
                  <FiGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-3 py-2 text-sm ${viewMode === 'list' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                >
                  <FiList className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Exams Display */}
        {filteredExams.length > 0 ? (
          <div className={`
            ${viewMode === 'grid'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6'
              : 'space-y-4'
            }
          `}>
            <AnimatePresence>
              {filteredExams.map((exam) => (
                <motion.div
                  key={exam._id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className={`
                    bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200
                    ${viewMode === 'list' ? 'p-4' : 'p-6'}
                  `}
                >
                  {viewMode === 'grid' ? (
                    <div>
                      {/* Card Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={selectedExams.includes(exam._id)}
                            onChange={() => toggleExamSelection(exam._id)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(getExamStatus(exam))}`}>
                            <div className="flex items-center gap-1">
                              {getStatusIcon(getExamStatus(exam))}
                              {getExamStatus(exam).charAt(0).toUpperCase() + getExamStatus(exam).slice(1)}
                            </div>
                          </div>
                        </div>

                        <div className="relative">
                          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                            <FiMoreVertical className="w-4 h-4 text-gray-500" />
                          </button>
                        </div>
                      </div>

                      {/* Exam Info */}
                      <div className="mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">{exam.name}</h3>
                        <div className="space-y-2 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <FiBookOpen className="w-4 h-4" />
                            <span>{exam.examType}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <FiUsers className="w-4 h-4" />
                            <span>{exam.classNames?.join(', ')} - {exam.sections?.join(', ')}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <FiCalendar className="w-4 h-4" />
                            <span>{moment(exam.startDate).format('MMM DD')} - {moment(exam.endDate).format('MMM DD, YYYY')}</span>
                          </div>
                        </div>
                      </div>

                      {/* Subjects */}
                      {exam.subjects && exam.subjects.length > 0 && (
                        <div className="mb-4">
                          <p className="text-sm font-medium text-gray-700 mb-2">Subjects ({exam.subjects.length})</p>
                          <div className="flex flex-wrap gap-1">
                            {exam.subjects.slice(0, 3).map((subject, index) => (
                              <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md">
                                {subject.name || subject.subjectName}
                              </span>
                            ))}
                            {exam.subjects.length > 3 && (
                              <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md">
                                +{exam.subjects.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex gap-2 pt-4 border-t border-gray-100">
                        <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <FiEye className="w-4 h-4" />
                          View
                        </button>
                        <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                          <FiEdit3 className="w-4 h-4" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteExam(exam._id)}
                          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <FiTrash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* List View */
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        <input
                          type="checkbox"
                          checked={selectedExams.includes(exam._id)}
                          onChange={() => toggleExamSelection(exam._id)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="text-lg font-semibold text-gray-900 truncate">{exam.name}</h3>
                            <div className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(getExamStatus(exam))}`}>
                              <div className="flex items-center gap-1">
                                {getStatusIcon(getExamStatus(exam))}
                                {getExamStatus(exam).charAt(0).toUpperCase() + getExamStatus(exam).slice(1)}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span>{exam.examType}</span>
                            <span>{exam.classNames?.join(', ')}</span>
                            <span>{moment(exam.startDate).format('MMM DD')} - {moment(exam.endDate).format('MMM DD, YYYY')}</span>
                            <span>{exam.subjects?.length || 0} subjects</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <FiEye className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                          <FiEdit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteExam(exam._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12 bg-white rounded-xl border border-gray-200"
          >
            <FiBookOpen className="mx-auto text-6xl text-gray-300 mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">No exams found</h3>
            <p className="text-gray-500 mb-6">
              {searchTerm || filterStatus !== 'all' || filterType !== 'all' || filterClass !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Create your first exam to get started'
              }
            </p>
            {!searchTerm && filterStatus === 'all' && filterType === 'all' && filterClass === 'all' && (
              <button
                onClick={() => setShowCreateWizard(true)}
                style={{ backgroundColor: currentColor }}
                className="px-6 py-3 text-white rounded-lg hover:opacity-90 transition-opacity"
              >
                Create New Exam
              </button>
            )}
          </motion.div>
        )}

        {/* Create Exam Wizard */}
        <AnimatePresence>
          {showCreateWizard && (
            <ExamCreationWizard
              onClose={() => setShowCreateWizard(false)}
              onSuccess={() => {
                setShowCreateWizard(false);
                fetchExams();
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ExamManagement;
