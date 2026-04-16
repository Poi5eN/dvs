import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiBookOpen, 
  FiPlus, 
  FiTrash2, 
  FiClock, 
  FiCalendar, 
  FiEdit3,
  FiChevronDown,
  FiChevronUp
} from 'react-icons/fi';

const SubjectsStep = ({ 
  formData, 
  availableSubjects, 
  onAddSubject, 
  onRemoveSubject, 
  onUpdateAssessment 
}) => {
  const [expandedSubjects, setExpandedSubjects] = useState(new Set());
  const [selectedSubjectToAdd, setSelectedSubjectToAdd] = useState('');

  const toggleSubjectExpansion = (index) => {
    const newExpanded = new Set(expandedSubjects);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedSubjects(newExpanded);
  };

  const handleAddSubject = () => {
    if (selectedSubjectToAdd && !formData.subjects.find(s => s.name === selectedSubjectToAdd)) {
      onAddSubject(selectedSubjectToAdd);
      setSelectedSubjectToAdd('');
    }
  };

  const availableSubjectsToAdd = availableSubjects.filter(
    subject => !formData.subjects.find(s => s.name === subject)
  );

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 }
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-gray-800 mb-2">Configure Subjects & Schedule</h3>
        <p className="text-gray-600">Add subjects and set up their examination schedule</p>
      </div>

      {/* Add Subject Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-center mb-4">
          <FiPlus className="text-blue-500 mr-2" />
          <h4 className="text-lg font-semibold text-gray-800">Add Subject</h4>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={selectedSubjectToAdd}
            onChange={(e) => setSelectedSubjectToAdd(e.target.value)}
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select a subject to add</option>
            {availableSubjectsToAdd.map(subject => (
              <option key={subject} value={subject}>{subject}</option>
            ))}
          </select>
          
          <button
            onClick={handleAddSubject}
            disabled={!selectedSubjectToAdd}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
          >
            <FiPlus className="mr-2" />
            Add Subject
          </button>
        </div>
      </div>

      {/* Subjects List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-lg font-semibold text-gray-800">
            Exam Subjects ({formData.subjects.length})
          </h4>
          {formData.subjects.length > 0 && (
            <button
              onClick={() => {
                if (expandedSubjects.size === formData.subjects.length) {
                  setExpandedSubjects(new Set());
                } else {
                  setExpandedSubjects(new Set(formData.subjects.map((_, i) => i)));
                }
              }}
              className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
            >
              {expandedSubjects.size === formData.subjects.length ? 'Collapse All' : 'Expand All'}
            </button>
          )}
        </div>

        <AnimatePresence>
          {formData.subjects.map((subject, subjectIndex) => (
            <motion.div
              key={`${subject.name}-${subjectIndex}`}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              layout
              className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden"
            >
              {/* Subject Header */}
              <div className="p-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <FiBookOpen className="text-green-500 mr-3" />
                    <div>
                      <h5 className="font-semibold text-gray-800">{subject.name}</h5>
                      <p className="text-sm text-gray-500">
                        {subject.assessments.length} assessment(s)
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => toggleSubjectExpansion(subjectIndex)}
                      className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
                    >
                      {expandedSubjects.has(subjectIndex) ? <FiChevronUp /> : <FiChevronDown />}
                    </button>
                    <button
                      onClick={() => onRemoveSubject(subjectIndex)}
                      className="p-2 text-red-500 hover:text-red-700 transition-colors"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </div>

              {/* Subject Details */}
              <AnimatePresence>
                {expandedSubjects.has(subjectIndex) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 space-y-4">
                      {subject.assessments.map((assessment, assessmentIndex) => (
                        <div
                          key={assessmentIndex}
                          className="bg-gray-50 rounded-lg p-4 space-y-4"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <FiEdit3 className="text-blue-500 mr-2" />
                              <span className="font-medium text-gray-800">
                                Assessment {assessmentIndex + 1}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {/* Assessment Name */}
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Assessment Name
                              </label>
                              <input
                                type="text"
                                value={assessment.name}
                                onChange={(e) => onUpdateAssessment(subjectIndex, assessmentIndex, 'name', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., Main Exam"
                              />
                            </div>

                            {/* Total Marks */}
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Total Marks
                              </label>
                              <input
                                type="number"
                                value={assessment.totalMarks}
                                onChange={(e) => onUpdateAssessment(subjectIndex, assessmentIndex, 'totalMarks', parseInt(e.target.value))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                min="1"
                              />
                            </div>

                            {/* Passing Marks */}
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Passing Marks
                              </label>
                              <input
                                type="number"
                                value={assessment.passingMarks}
                                onChange={(e) => onUpdateAssessment(subjectIndex, assessmentIndex, 'passingMarks', parseInt(e.target.value))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                min="1"
                                max={assessment.totalMarks}
                              />
                            </div>

                            {/* Exam Date */}
                            <div>
                              <label className="flex items-center text-sm font-medium text-gray-700 mb-1">
                                <FiCalendar className="mr-1" />
                                Exam Date
                              </label>
                              <input
                                type="date"
                                value={assessment.examDate}
                                onChange={(e) => onUpdateAssessment(subjectIndex, assessmentIndex, 'examDate', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                min={formData.startDate}
                                max={formData.endDate}
                              />
                            </div>

                            {/* Start Time */}
                            <div>
                              <label className="flex items-center text-sm font-medium text-gray-700 mb-1">
                                <FiClock className="mr-1" />
                                Start Time
                              </label>
                              <input
                                type="time"
                                value={assessment.startTime}
                                onChange={(e) => onUpdateAssessment(subjectIndex, assessmentIndex, 'startTime', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              />
                            </div>

                            {/* End Time */}
                            <div>
                              <label className="flex items-center text-sm font-medium text-gray-700 mb-1">
                                <FiClock className="mr-1" />
                                End Time
                              </label>
                              <input
                                type="time"
                                value={assessment.endTime}
                                onChange={(e) => onUpdateAssessment(subjectIndex, assessmentIndex, 'endTime', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                min={assessment.startTime}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </AnimatePresence>

        {formData.subjects.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <FiBookOpen className="mx-auto text-4xl mb-4 text-gray-300" />
            <p className="text-lg mb-2">No subjects added yet</p>
            <p className="text-sm">Add subjects from the available list above to continue</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubjectsStep;
