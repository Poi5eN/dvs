import React, { useState, useEffect } from "react";
import { useStateContext } from "../../contexts/ContextProvider";
import axios from "axios";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { 
  FiPlus, 
  FiCalendar, 
  FiUsers, 
  FiBookOpen, 
  FiClock,
  FiSave,
  FiX,
  FiChevronDown,
  FiCheckCircle
} from "react-icons/fi";
import { API_CONFIG } from "../../config/apiConfig";

export default function CreateExamModern() {
  const { currentColor } = useStateContext();
  const [loading, setLoading] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [formData, setFormData] = useState({
    examName: "",
    examType: "Unit Test",
    className: "",
    section: "",
    startDate: "",
    endDate: "",
    resultPublishDate: "",
    subjects: [],
    totalMarks: 100,
    passingMarks: 35,
    instructions: ""
  });

  const user = JSON.parse(localStorage.getItem("user"));
  const authToken = localStorage.getItem("token");

  const examTypes = [
    "Unit Test", "Mid Term", "Final Term", "Weekly Test", 
    "Monthly Test", "Assessment", "Project", "Practical"
  ];

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      // Set teacher's class and section as default
      if (user?.classTeacher && user?.section) {
        setFormData(prev => ({
          ...prev,
          className: user.classTeacher,
          section: user.section
        }));
      }

      // Fetch subjects from assignments for the teacher's class
      const subjectsResponse = await axios.get(
        `${API_CONFIG.API_URL}/teacher/getAllAssignment?className=${user?.classTeacher}&section=${user?.section}`,
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      if (subjectsResponse.data?.success) {
        const assignmentData = subjectsResponse.data.allAssignment || [];
        const uniqueSubjects = [...new Set(assignmentData.map(item => item.subject))].filter(Boolean);

        // If no subjects from assignments, use default subjects
        if (uniqueSubjects.length === 0) {
          const defaultSubjects = [
            "Mathematics", "English", "Science", "Social Studies", "Hindi",
            "Computer Science", "Physical Education", "Art", "Music"
          ];
          setSubjects(defaultSubjects);
        } else {
          setSubjects(uniqueSubjects);
        }
      }
    } catch (error) {
      console.error('Error fetching initial data:', error);
      // Fallback to default subjects if API fails
      const defaultSubjects = [
        "Mathematics", "English", "Science", "Social Studies", "Hindi",
        "Computer Science", "Physical Education", "Art", "Music"
      ];
      setSubjects(defaultSubjects);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubjectToggle = (subject) => {
    setFormData(prev => ({
      ...prev,
      subjects: prev.subjects.includes(subject)
        ? prev.subjects.filter(s => s !== subject)
        : [...prev.subjects, subject]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.examName || !formData.startDate || !formData.endDate || formData.subjects.length === 0) {
      toast.error('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      const examData = {
        name: formData.examName,
        examType: formData.examType,
        term: formData.examType,
        classNames: [formData.className], // Array format like admin
        sections: [formData.section], // Array format like admin
        startDate: formData.startDate,
        endDate: formData.endDate,
        resultPublishDate: formData.resultPublishDate,
        subjects: formData.subjects.map(subject => ({
          name: subject,
          assessments: [{
            name: formData.examName,
            totalMarks: formData.totalMarks || 100,
            passingMarks: formData.passingMarks || 35,
            examDate: formData.startDate,
            startTime: new Date(formData.startDate),
            endTime: new Date(formData.endDate)
          }]
        })),
        gradeSystem: "Standard"
      };

      const response = await axios.post(
        `${API_CONFIG.API_URL}/exam/exams`,
        examData,
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      if (response.data?.success) {
        toast.success('Exam created successfully!');
        // Reset form
        setFormData({
          examName: "",
          examType: "Unit Test",
          className: user?.classTeacher || "",
          section: user?.section || "",
          startDate: "",
          endDate: "",
          resultPublishDate: "",
          subjects: [],
          totalMarks: 100,
          passingMarks: 35,
          instructions: ""
        });
      }
    } catch (error) {
      console.error('Error creating exam:', error);
      toast.error('Failed to create exam. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <nav className="flex text-sm text-gray-500 dark:text-gray-400 mb-2">
                <span>Home</span>
                <span className="mx-2">/</span>
                <span className="text-gray-900 dark:text-white">Create Examination</span>
              </nav>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Create New Exam</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Set up a new examination for your class</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
        >
          {/* Form Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-6">
            <h2 className="text-2xl font-bold text-white flex items-center">
              <FiPlus className="mr-3" />
              Examination Details
            </h2>
            <p className="text-blue-100 mt-1">Fill in the details to create a new examination</p>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Exam Name *
                </label>
                <input
                  type="text"
                  name="examName"
                  value={formData.examName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                  placeholder="Enter exam name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Exam Type *
                </label>
                <div className="relative">
                  <select
                    name="examType"
                    value={formData.examType}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white appearance-none transition-all duration-200"
                    required
                  >
                    {examTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Class and Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Class
                </label>
                <input
                  type="text"
                  value={formData.className}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-600 text-gray-500 dark:text-gray-400"
                  disabled
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Section
                </label>
                <input
                  type="text"
                  value={formData.section}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-600 text-gray-500 dark:text-gray-400"
                  disabled
                />
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Start Date *
                </label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  End Date *
                </label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Result Publish Date
                </label>
                <input
                  type="date"
                  name="resultPublishDate"
                  value={formData.resultPublishDate}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                />
              </div>
            </div>

            {/* Marks Configuration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Total Marks
                </label>
                <input
                  type="number"
                  name="totalMarks"
                  value={formData.totalMarks}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Passing Marks
                </label>
                <input
                  type="number"
                  name="passingMarks"
                  value={formData.passingMarks}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                  min="1"
                />
              </div>
            </div>

            {/* Subjects Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Select Subjects *
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {subjects.map(subject => (
                  <motion.div
                    key={subject}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                      formData.subjects.includes(subject)
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                        : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                    }`}
                    onClick={() => handleSubjectToggle(subject)}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{subject}</span>
                      {formData.subjects.includes(subject) && (
                        <FiCheckCircle className="w-4 h-4 text-blue-500" />
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
              {formData.subjects.length === 0 && (
                <p className="text-red-500 text-sm mt-2">Please select at least one subject</p>
              )}
            </div>

            {/* Instructions */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Exam Instructions
              </label>
              <textarea
                name="instructions"
                value={formData.instructions}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                placeholder="Enter any special instructions for the exam..."
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-6 border-t border-gray-200 dark:border-gray-700">
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white px-8 py-3 rounded-lg font-medium transition-all duration-200 shadow-lg flex items-center space-x-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Creating...</span>
                  </>
                ) : (
                  <>
                    <FiSave className="w-4 h-4" />
                    <span>Create Exam</span>
                  </>
                )}
              </motion.button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
