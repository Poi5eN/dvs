import React from 'react';
import { motion } from 'framer-motion';
import { FiCalendar, FiType, FiTag } from 'react-icons/fi';

const BasicInfoStep = ({ formData, setFormData }) => {
  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const examTypes = [
    'Unit Test',
    'Mid Term',
    'Final Exam',
    'Quarterly',
    'Half Yearly',
    'Annual',
    'Pre-Board',
    'Board Exam'
  ];

  const terms = [
    'TERM 1',
    'TERM 2', 
    'TERM 3'
  ];

  const inputVariants = {
    focus: { scale: 1.02, transition: { duration: 0.2 } },
    blur: { scale: 1, transition: { duration: 0.2 } }
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-gray-800 mb-2">Basic Exam Information</h3>
        <p className="text-gray-600">Let's start with the fundamental details of your exam</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Exam Name */}
        <motion.div 
          className="space-y-2"
          whileFocus="focus"
          whileBlur="blur"
          variants={inputVariants}
        >
          <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
            <FiType className="mr-2 text-blue-500" />
            Exam Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            placeholder="e.g., Mid Term Examination 2024"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-800 placeholder-gray-400"
          />
        </motion.div>

        {/* Exam Type */}
        <motion.div 
          className="space-y-2"
          whileFocus="focus"
          whileBlur="blur"
          variants={inputVariants}
        >
          <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
            <FiTag className="mr-2 text-green-500" />
            Exam Type *
          </label>
          <select
            value={formData.examType}
            onChange={(e) => handleInputChange('examType', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-800"
          >
            <option value="">Select exam type</option>
            {examTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </motion.div>

        {/* Term */}
        <motion.div 
          className="space-y-2"
          whileFocus="focus"
          whileBlur="blur"
          variants={inputVariants}
        >
          <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
            <FiTag className="mr-2 text-purple-500" />
            Term *
          </label>
          <select
            value={formData.term}
            onChange={(e) => handleInputChange('term', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-800"
          >
            <option value="">Select term</option>
            {terms.map(term => (
              <option key={term} value={term}>{term}</option>
            ))}
          </select>
        </motion.div>

        {/* Start Date */}
        <motion.div 
          className="space-y-2"
          whileFocus="focus"
          whileBlur="blur"
          variants={inputVariants}
        >
          <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
            <FiCalendar className="mr-2 text-blue-500" />
            Start Date *
          </label>
          <input
            type="date"
            value={formData.startDate}
            onChange={(e) => handleInputChange('startDate', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-800"
          />
        </motion.div>

        {/* End Date */}
        <motion.div 
          className="space-y-2"
          whileFocus="focus"
          whileBlur="blur"
          variants={inputVariants}
        >
          <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
            <FiCalendar className="mr-2 text-red-500" />
            End Date *
          </label>
          <input
            type="date"
            value={formData.endDate}
            onChange={(e) => handleInputChange('endDate', e.target.value)}
            min={formData.startDate}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-800"
          />
        </motion.div>

        {/* Result Publish Date */}
        <motion.div 
          className="space-y-2"
          whileFocus="focus"
          whileBlur="blur"
          variants={inputVariants}
        >
          <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
            <FiCalendar className="mr-2 text-green-500" />
            Result Publish Date
          </label>
          <input
            type="date"
            value={formData.resultPublishDate}
            onChange={(e) => handleInputChange('resultPublishDate', e.target.value)}
            min={formData.endDate}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-800"
          />
        </motion.div>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        <motion.div 
          className="bg-blue-50 border border-blue-200 rounded-xl p-4"
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-center mb-2">
            <FiType className="text-blue-500 mr-2" />
            <h4 className="font-medium text-blue-800">Exam Name</h4>
          </div>
          <p className="text-sm text-blue-600">Choose a clear, descriptive name that students and parents will easily understand.</p>
        </motion.div>

        <motion.div 
          className="bg-green-50 border border-green-200 rounded-xl p-4"
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-center mb-2">
            <FiTag className="text-green-500 mr-2" />
            <h4 className="font-medium text-green-800">Exam Type</h4>
          </div>
          <p className="text-sm text-green-600">Select the type that best categorizes this examination for reporting purposes.</p>
        </motion.div>

        <motion.div 
          className="bg-purple-50 border border-purple-200 rounded-xl p-4"
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-center mb-2">
            <FiCalendar className="text-purple-500 mr-2" />
            <h4 className="font-medium text-purple-800">Dates</h4>
          </div>
          <p className="text-sm text-purple-600">Set the exam period and when results will be published to students.</p>
        </motion.div>
      </div>
    </div>
  );
};

export default BasicInfoStep;
