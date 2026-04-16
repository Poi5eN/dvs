import React, { useEffect, useState } from "react";
import { useStateContext } from "../../contexts/ContextProvider";
import axios from "axios";
import { motion } from "framer-motion";
import { FiUsers, FiBookOpen, FiEye, FiDownload, FiFilter } from "react-icons/fi";
import PageHeaderWithBreadcrumb from "../../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../../Dynamic/BreadcrumbList";
import { API_CONFIG } from "../../config/apiConfig";
import { FormControl, Select, MenuItem } from "@mui/material";
import { toast } from "react-toastify";

const AdminStudentMarks = () => {
  const { setIsLoader } = useStateContext();
  const [marksData, setMarksData] = useState([]);
  const [studentLookup, setStudentLookup] = useState({});
  const [filteredMarks, setFilteredMarks] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedExam, setSelectedExam] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [examData, setExamData] = useState([]);
  const [error, setError] = useState(null);

  const authToken = localStorage.getItem("token");

  // Dynamic classes and sections from API
  const [availableClasses, setAvailableClasses] = useState([]);
  const [availableSections, setAvailableSections] = useState([]);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await axios.get(
        `${API_CONFIG.API_URL}/adminRoute/class`,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (response?.data?.success) {
        const classes = response.data.classes;
        const classNames = [...new Set(classes.map(cls => cls.className))];
        const sections = [...new Set(classes.flatMap(cls => cls.sections || []))];

        setAvailableClasses(classNames);
        setAvailableSections(sections);
      }
    } catch (error) {
      console.error("Error fetching classes:", error);
      // Fallback to default classes if API fails
      setAvailableClasses(["Nursery", "LKG", "UKG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]);
      setAvailableSections(["A", "B", "C", "D", "E"]);
    }
  };

  const getMarks = async () => {
    if (!selectedClass || !selectedSection) return;
    
    try {
      setIsLoader(true);
      const response = await axios.get(
        `${API_CONFIG.API_URL}/marks/getMarks?class=${selectedClass}&section=${selectedSection}`,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );
      
      if (response?.data?.success) {
        setMarksData(response.data.marks);
        setFilteredMarks(response.data.marks);
      } else {
        setError(response?.data?.message || "Failed to fetch marks.");
        console.error("Failed to fetch marks:", response?.data?.message);
      }
    } catch (error) {
      setError("Error fetching marks. Please check the console.");
      console.error("Error fetching marks:", error);
    } finally {
      setIsLoader(false);
    }
  };

  const getAllStudents = async () => {
    if (!selectedClass || !selectedSection) return;

    try {
      const response = await axios.get(
        `${API_CONFIG.API_URL}/student/students?class=${selectedClass}&section=${selectedSection}`,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (response?.data?.success) {
        const lookup = {};
        // Fixed: Use response.data.allStudent instead of response.data.students.data
        response.data.allStudent.forEach((student) => {
          lookup[student.studentId] = student.studentName;
        });
        setStudentLookup(lookup);
      } else {
        setError(response?.data?.message || "Failed to fetch students.");
        console.error("Failed to fetch students:", response?.data?.message);
      }
    } catch (error) {
      setError("Error fetching students. Please check the console.");
      console.error("Error fetching students:", error);
    }
  };

  const fetchExams = async () => {
    if (!selectedClass || !selectedSection) return;
    
    try {
      const response = await axios.get(
        `${API_CONFIG.API_URL}/exam/exams?className=${selectedClass}&section=${selectedSection}`,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );
      setExamData(response?.data?.exams || []);
    } catch (error) {
      console.error("Error fetching exams:", error);
    }
  };

  useEffect(() => {
    if (selectedClass && selectedSection) {
      getMarks();
      getAllStudents();
      fetchExams();
    }
  }, [selectedClass, selectedSection]);

  useEffect(() => {
    filterMarks();
  }, [marksData, selectedExam, selectedSubject]);

  const filterMarks = () => {
    let filtered = [...marksData];

    if (selectedExam) {
      filtered = filtered.filter(mark => mark.examId === selectedExam);
    }

    if (selectedSubject) {
      filtered = filtered.filter(mark => 
        mark.marks.some(m => m.subjectName === selectedSubject)
      );
    }

    setFilteredMarks(filtered);
  };

  const handleClassChange = (event) => {
    setSelectedClass(event.target.value);
    setSelectedSection("");
    setSelectedExam("");
    setSelectedSubject("");
    setMarksData([]);
    setFilteredMarks([]);
    setStudentLookup({});
    setExamData([]);
  };

  const handleSectionChange = (event) => {
    setSelectedSection(event.target.value);
    setSelectedExam("");
    setSelectedSubject("");
    setMarksData([]);
    setFilteredMarks([]);
  };

  const getUniqueSubjects = () => {
    const subjects = new Set();
    marksData.forEach(mark => {
      mark.marks.forEach(m => subjects.add(m.subjectName));
    });
    return Array.from(subjects);
  };

  const exportToCSV = () => {
    if (filteredMarks.length === 0) {
      toast.warning("No data to export");
      return;
    }

    const headers = ["Student ID", "Student Name", "Exam", "Subject", "Assessment", "Marks"];
    const csvData = [];

    filteredMarks.forEach(mark => {
      const studentName = studentLookup[mark.studentId] || "Unknown";
      mark.marks.forEach(subject => {
        subject.assessments.forEach(assessment => {
          csvData.push([
            mark.studentId,
            studentName,
            mark.examId,
            subject.subjectName,
            assessment.assessmentName,
            assessment.marksObtained
          ]);
        });
      });
    });

    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `student_marks_${selectedClass}_${selectedSection}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6">
      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <PageHeaderWithBreadcrumb
          breadcrumbItems={BreadcrumbList.adminDashboard}
          title="Student Marks Overview"
        />
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          View and manage student marks across all classes and subjects
        </p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Selected Class</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {selectedClass ? `Class ${selectedClass}` : 'None'}
              </p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
              <FiBookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Records</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{filteredMarks.length}</p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full">
              <FiUsers className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Unique Students</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {new Set(filteredMarks.map(m => m.studentId)).size}
              </p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
              <FiEye className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Subjects</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{getUniqueSubjects().length}</p>
            </div>
            <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full">
              <FiFilter className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Filters Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 border border-gray-200 dark:border-gray-700"
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Filters & Actions
          </h3>
          <button
            onClick={exportToCSV}
            disabled={filteredMarks.length === 0}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg disabled:transform-none disabled:cursor-not-allowed"
          >
            <FiDownload className="w-4 h-4" />
            Export CSV
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select Class <span className="text-red-500">*</span>
            </label>
            <FormControl fullWidth size="small">
              <Select
                value={selectedClass}
                onChange={handleClassChange}
                displayEmpty
                className="bg-white dark:bg-gray-700"
              >
                <MenuItem value="">-- Select a Class --</MenuItem>
                {availableClasses.map((className) => (
                  <MenuItem key={className} value={className}>
                    📚 Class {className}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select Section <span className="text-red-500">*</span>
            </label>
            <FormControl fullWidth size="small">
              <Select
                value={selectedSection}
                onChange={handleSectionChange}
                displayEmpty
                disabled={!selectedClass}
                className="bg-white dark:bg-gray-700"
              >
                <MenuItem value="">-- Select a Section --</MenuItem>
                {availableSections.map((section) => (
                  <MenuItem key={section} value={section}>
                    📝 Section {section}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Filter by Exam
            </label>
            <FormControl fullWidth size="small">
              <Select
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value)}
                displayEmpty
                disabled={!selectedClass || !selectedSection}
                className="bg-white dark:bg-gray-700"
              >
                <MenuItem value="">-- All Exams --</MenuItem>
                {examData.map((exam) => (
                  <MenuItem key={exam.examId} value={exam.examId}>
                    📝 {exam.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Filter by Subject
            </label>
            <FormControl fullWidth size="small">
              <Select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                displayEmpty
                disabled={!selectedClass || !selectedSection}
                className="bg-white dark:bg-gray-700"
              >
                <MenuItem value="">-- All Subjects --</MenuItem>
                {getUniqueSubjects().map((subject) => (
                  <MenuItem key={subject} value={subject}>
                    📚 {subject}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>
        </div>
      </motion.div>

      {/* Error State */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 mb-6"
        >
          <div className="flex items-center">
            <svg className="w-6 h-6 text-red-600 dark:text-red-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <h3 className="text-lg font-medium text-red-800 dark:text-red-200">Error</h3>
              <p className="text-red-600 dark:text-red-400">{error}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Marks Table */}
      {selectedClass && selectedSection && !error && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
        >
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Student Marks - Class {selectedClass}-{selectedSection}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {filteredMarks.length} records found
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                  <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600">
                    Student ID
                  </th>
                  <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600">
                    Student Name
                  </th>
                  <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600">
                    Exam
                  </th>
                  <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600">
                    Subject
                  </th>
                  <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600">
                    Assessment
                  </th>
                  <th className="px-4 py-3 text-center font-semibold border-b border-gray-200 dark:border-gray-600">
                    Marks
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800">
                {filteredMarks.length > 0 ? (
                  filteredMarks.map((mark, index) => (
                    mark.marks.map((subject, subjectIndex) => (
                      subject.assessments.map((assessment, assessmentIndex) => (
                        <tr
                          key={`${mark.studentId}-${subject.subjectName}-${assessment.assessmentName}-${index}-${subjectIndex}-${assessmentIndex}`}
                          className={`border-b border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150 ${
                            index % 2 === 0 ? 'bg-gray-50/50 dark:bg-gray-700/50' : ''
                          }`}
                        >
                          <td className="px-4 py-3 text-gray-900 dark:text-white font-medium">
                            {mark.studentId}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center text-xs font-medium text-gray-600 dark:text-gray-300">
                                {(studentLookup[mark.studentId] || '?').charAt(0).toUpperCase()}
                              </div>
                              <span className="font-medium text-gray-900 dark:text-white">
                                {studentLookup[mark.studentId] || 'Unknown Student'}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-gray-900 dark:text-white">
                            {mark.examId}
                          </td>
                          <td className="px-4 py-3 text-gray-900 dark:text-white">
                            {subject.subjectName}
                          </td>
                          <td className="px-4 py-3 text-gray-900 dark:text-white">
                            {assessment.assessmentName}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200">
                              {assessment.marksObtained}
                            </span>
                          </td>
                        </tr>
                      ))
                    ))
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                      No marks data available for the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Empty State */}
      {(!selectedClass || !selectedSection) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-8 text-center"
        >
          <svg className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Select Class and Section
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Please select a class and section to view student marks.
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default AdminStudentMarks;
