import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FiUsers, 
  FiBookOpen, 
  FiAward, 
  FiSave, 
  FiRefreshCw,
  FiFilter,
  FiSearch,
  FiCheckCircle,
  FiSettings
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import axios from 'axios';
import { API_CONFIG } from '../../config/apiConfig';
import { useStateContext } from '../../contexts/ContextProvider';

const ScholasticAllocation = () => {
  const { currentColor, setIsLoader } = useStateContext();
  const authToken = localStorage.getItem("token");
  const session = JSON.parse(localStorage.getItem("session"));

  // State management
  const [activeTab, setActiveTab] = useState('scholastic');
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedTerm, setSelectedTerm] = useState("");
  const [selectedExam, setSelectedExam] = useState("");
  const [students, setStudents] = useState([]);
  const [selectedAreas, setSelectedAreas] = useState([]);
  const [studentMarks, setStudentMarks] = useState({});
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  // Available options
  const classes = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
  const sections = ["A", "B", "C", "D", "E"];
  const terms = ["Term 1", "Term 2", "Annual"];
  const grades = ["A+", "A", "B+", "B", "C+", "C", "D", "E"];

  // Mock data for areas (in real app, fetch from API)
  const scholasticAreas = [
    { id: 1, name: 'Mathematics', gradingType: 'marks', maxMarks: 100 },
    { id: 2, name: 'Science', gradingType: 'marks', maxMarks: 100 },
    { id: 3, name: 'English', gradingType: 'marks', maxMarks: 100 },
    { id: 4, name: 'Social Studies', gradingType: 'marks', maxMarks: 100 },
    { id: 5, name: 'Hindi', gradingType: 'marks', maxMarks: 100 }
  ];

  const coScholasticAreas = [
    { id: 1, name: 'Work Education', gradingType: 'grades' },
    { id: 2, name: 'Art Education', gradingType: 'grades' },
    { id: 3, name: 'Health & Physical Education', gradingType: 'grades' },
    { id: 4, name: 'Discipline', gradingType: 'grades' },
    { id: 5, name: 'Regularity & Punctuality', gradingType: 'grades' },
    { id: 6, name: 'Cleanliness', gradingType: 'grades' },
    { id: 7, name: 'Leadership', gradingType: 'grades' },
    { id: 8, name: 'Co-operation', gradingType: 'grades' }
  ];

  const currentAreas = activeTab === 'scholastic' ? scholasticAreas : coScholasticAreas;

  useEffect(() => {
    if (selectedClass && selectedSection) {
      fetchStudents();
    }
  }, [selectedClass, selectedSection]);

  const fetchStudents = async () => {
    if (!selectedClass || !selectedSection) return;
    
    setLoading(true);
    try {
      const response = await axios.get(
        `${API_CONFIG.API_URL}/adminRoute/getAllStudents?className=${selectedClass}&section=${selectedSection}&session=${session}`,
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );
      
      if (response?.data?.success) {
        setStudents(response.data.students.data || []);
      }
    } catch (error) {
      console.error("Error fetching students:", error);
      toast.error("Failed to fetch students");
    } finally {
      setLoading(false);
    }
  };

  const handleAreaSelection = (areaId) => {
    setSelectedAreas(prev => {
      if (prev.includes(areaId)) {
        return prev.filter(id => id !== areaId);
      } else {
        return [...prev, areaId];
      }
    });
    setStudentMarks({});
  };

  const handleMarksChange = (studentId, areaId, value) => {
    setStudentMarks(prev => ({
      ...prev,
      [`${studentId}-${areaId}`]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedClass || !selectedSection || !selectedTerm) {
      toast.error("Please select class, section, and term");
      return;
    }

    if (selectedAreas.length === 0) {
      toast.error("Please select at least one area");
      return;
    }

    setLoading(true);
    try {
      const marksData = Object.entries(studentMarks)
        .filter(([key, value]) => value !== "")
        .map(([key, value]) => {
          const [studentId, areaId] = key.split('-');
          const area = currentAreas.find(a => a.id === parseInt(areaId));
          return {
            studentId,
            areaId: parseInt(areaId),
            areaName: area?.name,
            value: area?.gradingType === 'marks' ? parseFloat(value) : value,
            gradingType: area?.gradingType
          };
        });

      const endpoint = activeTab === 'scholastic' 
        ? `${API_CONFIG.API_URL}/exam/scholastic-marks`
        : `${API_CONFIG.API_URL}/exam/co-scholastic-marks`;

      const response = await axios.post(
        endpoint,
        {
          className: selectedClass,
          section: selectedSection,
          term: selectedTerm,
          examId: selectedExam,
          type: activeTab,
          marks: marksData
        },
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      if (response?.data?.success) {
        toast.success(`${activeTab === 'scholastic' ? 'Scholastic' : 'Co-scholastic'} marks submitted successfully!`);
        setStudentMarks({});
      }
    } catch (error) {
      console.error("Error submitting marks:", error);
      toast.error("Failed to submit marks");
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(student =>
    student.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.fatherName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.admissionNumber?.toString().includes(searchTerm) ||
    student.rollNo?.toString().includes(searchTerm)
  ).sort((a, b) => {
    let aValue, bValue;
    switch (sortBy) {
      case "name":
        aValue = a.studentName?.toLowerCase() || "";
        bValue = b.studentName?.toLowerCase() || "";
        break;
      case "rollNo":
        aValue = parseInt(a.rollNo) || 0;
        bValue = parseInt(b.rollNo) || 0;
        break;
      default:
        aValue = a.studentName?.toLowerCase() || "";
        bValue = b.studentName?.toLowerCase() || "";
    }
    
    if (sortOrder === "asc") {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FiUsers className="text-indigo-600" />
              {activeTab === 'scholastic' ? 'Scholastic' : 'Co-Scholastic'} Marks Allocation
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Allocate {activeTab === 'scholastic' ? 'academic subject' : 'life skills'} marks to students
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <FiRefreshCw /> Refresh
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg mb-6">
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('scholastic')}
            className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${
              activeTab === 'scholastic'
                ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            }`}
          >
            <FiBookOpen className="inline mr-2" />
            Scholastic Areas
          </button>
          <button
            onClick={() => setActiveTab('co-scholastic')}
            className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${
              activeTab === 'co-scholastic'
                ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            }`}
          >
            <FiAward className="inline mr-2" />
            Co-Scholastic Areas
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <FiFilter /> Selection Filters
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Class
            </label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Select Class</option>
              {classes.map(cls => (
                <option key={cls} value={cls}>{cls}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Section
            </label>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Select Section</option>
              {sections.map(section => (
                <option key={section} value={section}>{section}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Term
            </label>
            <select
              value={selectedTerm}
              onChange={(e) => setSelectedTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Select Term</option>
              {terms.map(term => (
                <option key={term} value={term}>{term}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Search Students
            </label>
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, roll no..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Area Selection */}
      {selectedClass && selectedSection && selectedTerm && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <FiSettings /> Select {activeTab === 'scholastic' ? 'Scholastic' : 'Co-Scholastic'} Areas
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {currentAreas.map((area) => (
              <div
                key={area.id}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedAreas.includes(area.id)
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                    : 'border-gray-200 dark:border-gray-600 hover:border-indigo-300'
                }`}
                onClick={() => handleAreaSelection(area.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {activeTab === 'scholastic' ? (
                      <FiBookOpen className="text-indigo-600" />
                    ) : (
                      <FiAward className="text-green-600" />
                    )}
                    <span className="font-medium text-gray-900 dark:text-white">
                      {area.name}
                    </span>
                  </div>
                  {selectedAreas.includes(area.id) && (
                    <FiCheckCircle className="text-indigo-600" />
                  )}
                </div>
                <div className="mt-2">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    area.gradingType === 'marks'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                      : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  }`}>
                    {area.gradingType === 'marks' ? `Max: ${area.maxMarks}` : 'Grade Based'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Marks Entry */}
      {selectedClass && selectedSection && selectedTerm && selectedAreas.length > 0 && filteredStudents.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Enter {activeTab === 'scholastic' ? 'Marks' : 'Grades'} for Students
            </h3>
            <div className="flex gap-4">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="name">Sort by Name</option>
                <option value="rollNo">Sort by Roll No</option>
              </select>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-700">
                    <th className="border border-gray-200 dark:border-gray-600 px-4 py-3 text-left text-sm font-medium text-gray-900 dark:text-white">
                      Student Details
                    </th>
                    {selectedAreas.map(areaId => {
                      const area = currentAreas.find(a => a.id === areaId);
                      return (
                        <th key={areaId} className="border border-gray-200 dark:border-gray-600 px-4 py-3 text-center text-sm font-medium text-gray-900 dark:text-white">
                          {area?.name}
                          <br />
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {area?.gradingType === 'marks' ? `(Max: ${area.maxMarks})` : '(A+ to E)'}
                          </span>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student, index) => (
                    <tr key={student.studentId} className={index % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-700'}>
                      <td className="border border-gray-200 dark:border-gray-600 px-4 py-3">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {student.studentName}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            Roll: {student.rollNo} | Adm: {student.admissionNumber}
                          </div>
                        </div>
                      </td>
                      {selectedAreas.map(areaId => {
                        const area = currentAreas.find(a => a.id === areaId);
                        const key = `${student.studentId}-${areaId}`;
                        return (
                          <td key={areaId} className="border border-gray-200 dark:border-gray-600 px-4 py-3">
                            {area?.gradingType === 'marks' ? (
                              <input
                                type="number"
                                min="0"
                                max={area.maxMarks}
                                value={studentMarks[key] || ""}
                                onChange={(e) => handleMarksChange(student.studentId, areaId, e.target.value)}
                                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white text-center"
                                placeholder="0"
                              />
                            ) : (
                              <select
                                value={studentMarks[key] || ""}
                                onChange={(e) => handleMarksChange(student.studentId, areaId, e.target.value)}
                                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white text-center"
                              >
                                <option value="">Select Grade</option>
                                {grades.map(grade => (
                                  <option key={grade} value={grade}>{grade}</option>
                                ))}
                              </select>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {filteredStudents.length} students • {selectedAreas.length} areas selected
              </div>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiSave />
                {loading ? 'Saving...' : `Save ${activeTab === 'scholastic' ? 'Marks' : 'Grades'}`}
              </button>
            </div>
          </form>
        </motion.div>
      )}
    </div>
  );
};

export default ScholasticAllocation;
