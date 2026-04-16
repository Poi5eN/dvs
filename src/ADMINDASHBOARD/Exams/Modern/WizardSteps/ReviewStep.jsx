import React from 'react';
import { motion } from 'framer-motion';
import { 
  FiCheck, 
  FiCalendar, 
  FiUsers, 
  FiBookOpen, 
  FiClock,
  FiEdit3,
  FiTag
} from 'react-icons/fi';

const ReviewStep = ({ formData }) => {
  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'Not set';
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-gray-800 mb-2">Review & Confirm</h3>
        <p className="text-gray-600">Please review all the details before creating the exam</p>
      </div>

      {/* Basic Information */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.1 }}
        className="bg-white border border-gray-200 rounded-xl p-6"
      >
        <div className="flex items-center mb-4">
          <FiEdit3 className="text-blue-500 mr-3" />
          <h4 className="text-lg font-semibold text-gray-800">Basic Information</h4>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div>
              <span className="text-sm text-gray-500">Exam Name</span>
              <p className="font-medium text-gray-800">{formData.name || 'Not specified'}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Exam Type</span>
              <p className="font-medium text-gray-800">{formData.examType || 'Not specified'}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Term</span>
              <p className="font-medium text-gray-800">{formData.term || 'Not specified'}</p>
            </div>
          </div>
          
          <div className="space-y-3">
            <div>
              <span className="text-sm text-gray-500">Start Date</span>
              <p className="font-medium text-gray-800">{formatDate(formData.startDate)}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">End Date</span>
              <p className="font-medium text-gray-800">{formatDate(formData.endDate)}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Result Publish Date</span>
              <p className="font-medium text-gray-800">{formatDate(formData.resultPublishDate)}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Classes & Sections */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.2 }}
        className="bg-white border border-gray-200 rounded-xl p-6"
      >
        <div className="flex items-center mb-4">
          <FiUsers className="text-green-500 mr-3" />
          <h4 className="text-lg font-semibold text-gray-800">Classes & Sections</h4>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <span className="text-sm text-gray-500">Selected Classes</span>
            <p className="font-medium text-gray-800">
              {formData.classNames.length > 0 ? formData.classNames.join(', ') : 'None selected'}
            </p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Selected Sections</span>
            <p className="font-medium text-gray-800">
              {formData.sections.length > 0 ? formData.sections.join(', ') : 'None selected'}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Subjects & Schedule */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.3 }}
        className="bg-white border border-gray-200 rounded-xl p-6"
      >
        <div className="flex items-center mb-4">
          <FiBookOpen className="text-purple-500 mr-3" />
          <h4 className="text-lg font-semibold text-gray-800">
            Subjects & Schedule ({formData.subjects.length})
          </h4>
        </div>
        
        {formData.subjects.length > 0 ? (
          <div className="space-y-4">
            {formData.subjects.map((subject, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-4">
                <h5 className="font-semibold text-gray-800 mb-3">{subject.name}</h5>
                
                {subject.assessments.map((assessment, assessmentIndex) => (
                  <div key={assessmentIndex} className="bg-white rounded-lg p-3 mb-2 last:mb-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                      <div>
                        <span className="text-gray-500">Assessment:</span>
                        <p className="font-medium">{assessment.name}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Marks:</span>
                        <p className="font-medium">{assessment.totalMarks} (Pass: {assessment.passingMarks})</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Date:</span>
                        <p className="font-medium">{formatDate(assessment.examDate)}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Time:</span>
                        <p className="font-medium">
                          {formatTime(assessment.startTime)} - {formatTime(assessment.endTime)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No subjects configured</p>
        )}
      </motion.div>

      {/* Summary Stats */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.4 }}
        className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-6"
      >
        <div className="flex items-center mb-4">
          <FiCheck className="text-blue-500 mr-3" />
          <h4 className="text-lg font-semibold text-gray-800">Exam Summary</h4>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{formData.classNames.length}</div>
            <div className="text-sm text-gray-600">Class(es)</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{formData.sections.length}</div>
            <div className="text-sm text-gray-600">Section(s)</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{formData.subjects.length}</div>
            <div className="text-sm text-gray-600">Subject(s)</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">
              {formData.subjects.reduce((total, subject) => total + subject.assessments.length, 0)}
            </div>
            <div className="text-sm text-gray-600">Assessment(s)</div>
          </div>
        </div>
      </motion.div>

      {/* Important Notes */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.5 }}
        className="bg-yellow-50 border border-yellow-200 rounded-xl p-6"
      >
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-yellow-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-yellow-800 mb-2">
              Before You Proceed
            </h3>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• Ensure all dates and times are correct</li>
              <li>• Verify that all required subjects are included</li>
              <li>• Check that section selections are accurate</li>
              <li>• Once created, some details may not be editable</li>
            </ul>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ReviewStep;
