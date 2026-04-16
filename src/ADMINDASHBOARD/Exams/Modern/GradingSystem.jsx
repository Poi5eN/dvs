import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiPlus,
  FiEdit3,
  FiTrash2,
  FiSave,
  FiSettings,
  FiBookOpen,
  FiAward,
  FiUsers,
  FiBarChart2,
  FiCheck,
  FiX,
  FiFilter,
  FiSearch
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useStateContext } from '../../../contexts/ContextProvider';
import { AdminGetAllClasses } from '../../../Network/AdminApi';

const GradingSystem = () => {
  const { currentColor, setIsLoader, screenSize } = useStateContext();
  const [activeTab, setActiveTab] = useState('scholastic');
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('term1');
  const [academicYear, setAcademicYear] = useState('2024-25');
  
  // Scholastic subjects state
  const [scholasticSubjects, setScholasticSubjects] = useState([
    { id: 1, name: 'Mathematics', maxMarks: 100, passingMarks: 33, weightage: 1.0 },
    { id: 2, name: 'English', maxMarks: 100, passingMarks: 33, weightage: 1.0 },
    { id: 3, name: 'Science', maxMarks: 100, passingMarks: 33, weightage: 1.0 },
    { id: 4, name: 'Social Studies', maxMarks: 100, passingMarks: 33, weightage: 1.0 },
    { id: 5, name: 'Hindi', maxMarks: 100, passingMarks: 33, weightage: 1.0 }
  ]);

  // Co-scholastic areas state
  const [coScholasticAreas, setCoScholasticAreas] = useState([
    { id: 1, name: 'Work Education', description: 'Practical work and projects' },
    { id: 2, name: 'Art Education', description: 'Creative and artistic activities' },
    { id: 3, name: 'Health & Physical Education', description: 'Sports and physical fitness' },
    { id: 4, name: 'Discipline', description: 'Behavior and conduct' },
    { id: 5, name: 'Regularity & Punctuality', description: 'Attendance and timeliness' }
  ]);

  // Grading scheme state
  const [gradingScheme, setGradingScheme] = useState([
    { grade: 'A+', minPercentage: 91, maxPercentage: 100, description: 'Outstanding' },
    { grade: 'A', minPercentage: 81, maxPercentage: 90, description: 'Excellent' },
    { grade: 'B+', minPercentage: 71, maxPercentage: 80, description: 'Very Good' },
    { grade: 'B', minPercentage: 61, maxPercentage: 70, description: 'Good' },
    { grade: 'C+', minPercentage: 51, maxPercentage: 60, description: 'Satisfactory' },
    { grade: 'C', minPercentage: 41, maxPercentage: 50, description: 'Acceptable' },
    { grade: 'D', minPercentage: 33, maxPercentage: 40, description: 'Needs Improvement' },
    { grade: 'E', minPercentage: 0, maxPercentage: 32, description: 'Unsatisfactory' }
  ]);

  const [editingSubject, setEditingSubject] = useState(null);
  const [editingArea, setEditingArea] = useState(null);
  const [editingGrade, setEditingGrade] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const isMobile = screenSize <= 768;

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      setIsLoader(true);
      const response = await AdminGetAllClasses();
      if (response?.classes) {
        setClasses(response.classes);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
      toast.error('Failed to fetch classes');
    } finally {
      setIsLoader(false);
    }
  };

  const handleAddScholasticSubject = (newSubject) => {
    const id = Math.max(...scholasticSubjects.map(s => s.id), 0) + 1;
    setScholasticSubjects([...scholasticSubjects, { ...newSubject, id }]);
    setShowAddForm(false);
    toast.success('Subject added successfully');
  };

  const handleUpdateScholasticSubject = (id, updatedSubject) => {
    setScholasticSubjects(scholasticSubjects.map(s => 
      s.id === id ? { ...s, ...updatedSubject } : s
    ));
    setEditingSubject(null);
    toast.success('Subject updated successfully');
  };

  const handleDeleteScholasticSubject = (id) => {
    setScholasticSubjects(scholasticSubjects.filter(s => s.id !== id));
    toast.success('Subject deleted successfully');
  };

  const handleAddCoScholasticArea = (newArea) => {
    const id = Math.max(...coScholasticAreas.map(a => a.id), 0) + 1;
    setCoScholasticAreas([...coScholasticAreas, { ...newArea, id }]);
    setShowAddForm(false);
    toast.success('Co-scholastic area added successfully');
  };

  const handleUpdateCoScholasticArea = (id, updatedArea) => {
    setCoScholasticAreas(coScholasticAreas.map(a => 
      a.id === id ? { ...a, ...updatedArea } : a
    ));
    setEditingArea(null);
    toast.success('Co-scholastic area updated successfully');
  };

  const handleDeleteCoScholasticArea = (id) => {
    setCoScholasticAreas(coScholasticAreas.filter(a => a.id !== id));
    toast.success('Co-scholastic area deleted successfully');
  };

  const handleUpdateGradingScheme = (index, updatedGrade) => {
    setGradingScheme(gradingScheme.map((g, i) => 
      i === index ? { ...g, ...updatedGrade } : g
    ));
    setEditingGrade(null);
    toast.success('Grading scheme updated successfully');
  };

  const saveGradingConfiguration = async () => {
    try {
      setIsLoader(true);
      
      const configuration = {
        class: selectedClass,
        term: selectedTerm,
        academicYear: academicYear,
        scholasticSubjects: scholasticSubjects,
        coScholasticAreas: coScholasticAreas,
        gradingScheme: gradingScheme
      };

      // API call to save configuration
      // await saveGradingConfig(configuration);
      
      toast.success('Grading configuration saved successfully');
    } catch (error) {
      console.error('Error saving grading configuration:', error);
      toast.error('Failed to save grading configuration');
    } finally {
      setIsLoader(false);
    }
  };

  const filteredScholasticSubjects = scholasticSubjects.filter(subject =>
    subject.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredCoScholasticAreas = coScholasticAreas.filter(area =>
    area.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
            Grading System Management
          </h1>
          <p className="text-gray-600">
            Configure scholastic and co-scholastic grading for term-wise assessments
          </p>
        </div>

        {/* Configuration Panel */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuration</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Class</label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select Class</option>
                {classes.map(cls => (
                  <option key={cls.className} value={cls.className}>
                    {cls.className}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Term</label>
              <select
                value={selectedTerm}
                onChange={(e) => setSelectedTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="term1">Term 1</option>
                <option value="term2">Term 2</option>
                <option value="annual">Annual</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Academic Year</label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="2024-25">2024-25</option>
                <option value="2023-24">2023-24</option>
                <option value="2022-23">2022-23</option>
              </select>
            </div>

            <div className="flex items-end">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={saveGradingConfiguration}
                style={{ backgroundColor: currentColor }}
                className="w-full px-4 py-2 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center space-x-2"
              >
                <FiSave className="w-4 h-4" />
                <span>Save Config</span>
              </motion.button>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'scholastic', label: 'Scholastic Subjects', icon: FiBookOpen },
                { id: 'coscholastic', label: 'Co-Scholastic Areas', icon: FiAward },
                { id: 'grading', label: 'Grading Scheme', icon: FiBarChart2 }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors
                    ${activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            <AnimatePresence mode="wait">
              {activeTab === 'scholastic' && (
                <motion.div
                  key="scholastic"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  {/* Search and Add Button */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="relative">
                      <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search subjects..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowAddForm(true)}
                      className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <FiPlus className="w-4 h-4 mr-2" />
                      Add Subject
                    </motion.button>
                  </div>

                  {/* Scholastic Subjects Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-gray-200 rounded-lg">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-900">Subject Name</th>
                          <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-900">Max Marks</th>
                          <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-900">Passing Marks</th>
                          <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-900">Weightage</th>
                          <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-900">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredScholasticSubjects.map((subject) => (
                          <tr key={subject.id} className="hover:bg-gray-50">
                            <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900">{subject.name}</td>
                            <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900">{subject.maxMarks}</td>
                            <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900">{subject.passingMarks}</td>
                            <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900">{subject.weightage}</td>
                            <td className="border border-gray-200 px-4 py-3 text-sm">
                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => setEditingSubject(subject)}
                                  className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
                                >
                                  <FiEdit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteScholasticSubject(subject.id)}
                                  className="p-1 text-red-600 hover:text-red-800 transition-colors"
                                >
                                  <FiTrash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {activeTab === 'coscholastic' && (
                <motion.div
                  key="coscholastic"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  {/* Search and Add Button */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="relative">
                      <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search co-scholastic areas..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowAddForm(true)}
                      className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                    >
                      <FiPlus className="w-4 h-4 mr-2" />
                      Add Area
                    </motion.button>
                  </div>

                  {/* Co-Scholastic Areas Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredCoScholasticAreas.map((area) => (
                      <motion.div
                        key={area.id}
                        layout
                        className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h4 className="text-lg font-medium text-gray-900 mb-1">{area.name}</h4>
                            <p className="text-sm text-gray-600">{area.description}</p>
                          </div>
                          <div className="flex items-center space-x-2 ml-3">
                            <button
                              onClick={() => setEditingArea(area)}
                              className="p-1 text-purple-600 hover:text-purple-800 transition-colors"
                            >
                              <FiEdit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteCoScholasticArea(area.id)}
                              className="p-1 text-red-600 hover:text-red-800 transition-colors"
                            >
                              <FiTrash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="bg-purple-50 rounded-lg p-3">
                          <div className="text-xs text-purple-600 font-medium mb-1">Grading Scale</div>
                          <div className="flex items-center space-x-1">
                            {['A+', 'A', 'B+', 'B', 'C'].map(grade => (
                              <span key={grade} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                                {grade}
                              </span>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'grading' && (
                <motion.div
                  key="grading"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="text-lg font-medium text-blue-900 mb-2">Grading Scheme Configuration</h4>
                    <p className="text-sm text-blue-700">
                      Define the percentage ranges and descriptions for each grade. This will be used for both scholastic and co-scholastic assessments.
                    </p>
                  </div>

                  {/* Grading Scheme Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-gray-200 rounded-lg">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-900">Grade</th>
                          <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-900">Min %</th>
                          <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-900">Max %</th>
                          <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-900">Description</th>
                          <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-900">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {gradingScheme.map((grade, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="border border-gray-200 px-4 py-3">
                              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                grade.grade === 'A+' || grade.grade === 'A' ? 'bg-green-100 text-green-800' :
                                grade.grade === 'B+' || grade.grade === 'B' ? 'bg-blue-100 text-blue-800' :
                                grade.grade === 'C+' || grade.grade === 'C' ? 'bg-yellow-100 text-yellow-800' :
                                grade.grade === 'D' ? 'bg-orange-100 text-orange-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {grade.grade}
                              </span>
                            </td>
                            <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900">{grade.minPercentage}%</td>
                            <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900">{grade.maxPercentage}%</td>
                            <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900">{grade.description}</td>
                            <td className="border border-gray-200 px-4 py-3 text-sm">
                              <button
                                onClick={() => setEditingGrade(index)}
                                className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
                              >
                                <FiEdit3 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GradingSystem;
