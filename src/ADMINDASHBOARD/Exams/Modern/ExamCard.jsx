import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiCalendar, 
  FiUsers, 
  FiBookOpen,
  FiEdit3,
  FiTrash2,
  FiEye,
  FiMoreVertical,
  FiClock,
  FiTag
} from 'react-icons/fi';

const ExamCard = ({ exam, viewMode, onEdit, onDelete, onView }) => {
  const [showActions, setShowActions] = useState(false);

  const getExamStatus = (exam) => {
    const now = new Date();
    const startDate = new Date(exam.startDate);
    const endDate = new Date(exam.endDate);

    if (startDate > now) return 'upcoming';
    if (startDate <= now && endDate >= now) return 'active';
    return 'completed';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'active': return 'bg-green-100 text-green-800 border-green-200';
      case 'completed': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const status = getExamStatus(exam);
  const statusColor = getStatusColor(status);

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 }
  };

  if (viewMode === 'list') {
    return (
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        whileHover={{ y: -1 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200"
      >
        <div className="flex items-center justify-between">
          <div className="flex-1 grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
            {/* Exam Info */}
            <div className="md:col-span-2">
              <h3 className="font-semibold text-gray-900 mb-1">{exam.name}</h3>
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${statusColor}`}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </span>
                <span className="text-sm text-gray-500">{exam.examType}</span>
              </div>
            </div>

            {/* Dates */}
            <div className="text-sm">
              <div className="flex items-center text-gray-600 mb-1">
                <FiCalendar className="mr-1" />
                {formatDate(exam.startDate)}
              </div>
              <div className="text-gray-500">to {formatDate(exam.endDate)}</div>
            </div>

            {/* Classes & Sections */}
            <div className="text-sm">
              <div className="flex items-center text-gray-600 mb-1">
                <FiUsers className="mr-1" />
                {exam.classNames.join(', ')}
              </div>
              <div className="text-gray-500">{exam.sections.length} section(s)</div>
            </div>

            {/* Subjects */}
            <div className="text-sm">
              <div className="flex items-center text-gray-600 mb-1">
                <FiBookOpen className="mr-1" />
                {exam.subjects.length} subject(s)
              </div>
              <div className="text-gray-500">{exam.term}</div>
            </div>
          </div>

          {/* Actions */}
          <div className="relative">
            <button
              onClick={() => setShowActions(!showActions)}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <FiMoreVertical />
            </button>

            <AnimatePresence>
              {showActions && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-10"
                >
                  <button
                    onClick={() => { onView(exam); setShowActions(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                  >
                    <FiEye className="mr-2" />
                    View Details
                  </button>
                  <button
                    onClick={() => { onEdit(exam); setShowActions(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                  >
                    <FiEdit3 className="mr-2" />
                    Edit Exam
                  </button>
                  <button
                    onClick={() => { onDelete(exam); setShowActions(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center"
                  >
                    <FiTrash2 className="mr-2" />
                    Delete Exam
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    );
  }

  // Grid view
  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      whileHover={{ y: -4, scale: 1.02 }}
      className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-200"
    >
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{exam.name}</h3>
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium border ${statusColor}`}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </span>
              <span className="text-sm text-gray-500">{exam.examType}</span>
            </div>
          </div>
          
          <div className="relative">
            <button
              onClick={() => setShowActions(!showActions)}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <FiMoreVertical />
            </button>

            <AnimatePresence>
              {showActions && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-10"
                >
                  <button
                    onClick={() => { onView(exam); setShowActions(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                  >
                    <FiEye className="mr-2" />
                    View Details
                  </button>
                  <button
                    onClick={() => { onEdit(exam); setShowActions(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                  >
                    <FiEdit3 className="mr-2" />
                    Edit Exam
                  </button>
                  <button
                    onClick={() => { onDelete(exam); setShowActions(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center"
                  >
                    <FiTrash2 className="mr-2" />
                    Delete Exam
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Dates */}
        <div className="flex items-center text-sm text-gray-600 mb-3">
          <FiCalendar className="mr-2" />
          <span>{formatDate(exam.startDate)} - {formatDate(exam.endDate)}</span>
        </div>

        {/* Term */}
        <div className="flex items-center text-sm text-gray-600 mb-4">
          <FiTag className="mr-2" />
          <span>{exam.term}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="px-6 pb-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-lg mx-auto mb-2">
              <FiUsers className="text-blue-600" />
            </div>
            <div className="text-sm font-medium text-gray-900">{exam.sections.length}</div>
            <div className="text-xs text-gray-500">Section(s)</div>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center w-10 h-10 bg-green-100 rounded-lg mx-auto mb-2">
              <FiBookOpen className="text-green-600" />
            </div>
            <div className="text-sm font-medium text-gray-900">{exam.subjects.length}</div>
            <div className="text-xs text-gray-500">Subject(s)</div>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center w-10 h-10 bg-purple-100 rounded-lg mx-auto mb-2">
              <FiClock className="text-purple-600" />
            </div>
            <div className="text-sm font-medium text-gray-900">
              {exam.subjects.reduce((total, subject) => total + subject.assessments.length, 0)}
            </div>
            <div className="text-xs text-gray-500">Assessment(s)</div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">
            Classes: {exam.classNames.join(', ')}
          </div>
          <button
            onClick={() => onView(exam)}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            View Details →
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ExamCard;
