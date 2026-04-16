import React from 'react';
import { motion } from 'framer-motion';
import { FiUsers, FiCheck, FiChevronRight } from 'react-icons/fi';

const ClassSectionStep = ({ 
  formData, 
  availableClasses, 
  availableSections, 
  selectedClass, 
  onClassSelect, 
  onSectionToggle 
}) => {
  const cardVariants = {
    hover: { scale: 1.02, y: -2 },
    tap: { scale: 0.98 }
  };

  const sectionVariants = {
    selected: { scale: 1.05, backgroundColor: '#EBF8FF' },
    unselected: { scale: 1, backgroundColor: '#FFFFFF' }
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-gray-800 mb-2">Select Classes & Sections</h3>
        <p className="text-gray-600">Choose which classes and sections will participate in this exam</p>
      </div>

      {/* Class Selection */}
      <div className="space-y-4">
        <div className="flex items-center mb-4">
          <FiUsers className="text-blue-500 mr-2" />
          <h4 className="text-lg font-semibold text-gray-800">Select Class</h4>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {availableClasses.map((classItem) => (
            <motion.div
              key={classItem.value}
              variants={cardVariants}
              whileHover="hover"
              whileTap="tap"
              onClick={() => onClassSelect(classItem)}
              className={`
                relative cursor-pointer rounded-xl border-2 p-4 transition-all duration-200
                ${selectedClass?.value === classItem.value
                  ? 'border-blue-500 bg-blue-50 shadow-lg'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                }
              `}
            >
              {selectedClass?.value === classItem.value && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center"
                >
                  <FiCheck className="text-white text-sm" />
                </motion.div>
              )}
              
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-800 mb-1">
                  {classItem.label}
                </div>
                <div className="text-sm text-gray-500">
                  {classItem.sections?.length || 0} sections
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  {classItem.subjects?.length || 0} subjects
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Section Selection */}
      {selectedClass && availableSections.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-4"
        >
          <div className="flex items-center mb-4">
            <FiChevronRight className="text-green-500 mr-2" />
            <h4 className="text-lg font-semibold text-gray-800">Select Sections</h4>
            <span className="ml-2 text-sm text-gray-500">
              ({formData.sections.length} selected)
            </span>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {availableSections.map((section) => (
              <motion.div
                key={section}
                variants={sectionVariants}
                animate={formData.sections.includes(section) ? 'selected' : 'unselected'}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onSectionToggle(section)}
                className={`
                  relative cursor-pointer rounded-lg border-2 p-3 text-center transition-all duration-200
                  ${formData.sections.includes(section)
                    ? 'border-green-500 bg-green-50 shadow-md'
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                  }
                `}
              >
                {formData.sections.includes(section) && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center"
                  >
                    <FiCheck className="text-white text-xs" />
                  </motion.div>
                )}
                
                <div className="font-semibold text-gray-800">{section}</div>
              </motion.div>
            ))}
          </div>

          {/* Quick Select All/None */}
          <div className="flex space-x-3 mt-4">
            <button
              onClick={() => {
                availableSections.forEach(section => {
                  if (!formData.sections.includes(section)) {
                    onSectionToggle(section);
                  }
                });
              }}
              className="px-4 py-2 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
            >
              Select All
            </button>
            <button
              onClick={() => {
                formData.sections.forEach(section => {
                  onSectionToggle(section);
                });
              }}
              className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Clear All
            </button>
          </div>
        </motion.div>
      )}

      {/* Summary */}
      {selectedClass && formData.sections.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-xl p-6 mt-6"
        >
          <h5 className="font-semibold text-gray-800 mb-3">Selection Summary</h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-gray-600">Selected Class:</span>
              <div className="font-medium text-gray-800">{selectedClass.label}</div>
            </div>
            <div>
              <span className="text-sm text-gray-600">Selected Sections:</span>
              <div className="font-medium text-gray-800">
                {formData.sections.join(', ')}
              </div>
            </div>
          </div>
          <div className="mt-3 text-sm text-gray-600">
            This exam will be conducted for <strong>{formData.sections.length}</strong> section(s) 
            in class <strong>{selectedClass.label}</strong>
          </div>
        </motion.div>
      )}

      {/* Help Text */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mt-6">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-yellow-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-yellow-800">
              Important Note
            </h3>
            <div className="mt-1 text-sm text-yellow-700">
              You can only select one class at a time. If you need to create exams for multiple classes, 
              you'll need to create separate exams for each class.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClassSectionStep;
