import React, { useState, useEffect } from "react";
import { useStateContext } from "../../../contexts/ContextProvider";
import axios from "axios";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { 
  FiEye, 
  FiDownload, 
  FiFilter,
  FiSearch,
  FiBarChart3,
  FiTrendingUp,
  FiTrendingDown,
  FiRefreshCw
} from "react-icons/fi";
import { API_CONFIG } from "../../../config/apiConfig";

const AdminStudentMarks = () => {
  const { currentColor, setIsLoader } = useStateContext();
  const authToken = localStorage.getItem("token");
  const session = JSON.parse(localStorage.getItem("session"));

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedExam, setSelectedExam] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [examData, setExamData] = useState([]);
  const [students, setStudents] = useState([]);
  const [studentMarks, setStudentMarks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  const classes = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
  const sections = ["A", "B", "C", "D", "E"];

  useEffect(() => {
    fetchExams();
  }, []);

  useEffect(() => {
    if (selectedClass && selectedSection) {
      fetchStudents();
    }
  }, [selectedClass, selectedSection]);

  useEffect(() => {
    if (selectedExam && selectedSubject && selectedClass && selectedSection) {
      fetchStudentMarks();
    }
  }, [selectedExam, selectedSubject, selectedClass, selectedSection]);

  const fetchExams = async () => {
    setIsLoader(true);
    try {
      const response = await axios.get(
        `${API_CONFIG.API_URL}/exam/exams`,
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );
      setExamData(response?.data?.exams || []);
    } catch (error) {
      console.error("Error fetching exams:", error);
      toast.error("Failed to fetch exams");
    } finally {
      setIsLoader(false);
    }
  };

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

  const fetchStudentMarks = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${API_CONFIG.API_URL}/exam/marks?examId=${selectedExam}&subjectName=${selectedSubject}&className=${selectedClass}&section=${selectedSection}`,
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );
      
      if (response?.data?.success) {
        setStudentMarks(response.data.marks || []);
      }
    } catch (error) {
      console.error("Error fetching student marks:", error);
      toast.error("Failed to fetch student marks");
    } finally {
      setLoading(false);
    }
  };

  const getExamSubjects = () => {
    const exam = examData.find(e => e.examId === selectedExam);
    return exam?.subjects || [];
  };

  const calculateStats = () => {
    if (studentMarks.length === 0) return { average: 0, highest: 0, lowest: 0, passRate: 0 };

    const marks = studentMarks.map(mark => mark.totalMarks || 0);
    const average = marks.reduce((a, b) => a + b, 0) / marks.length;
    const highest = Math.max(...marks);
    const lowest = Math.min(...marks);
    const passed = studentMarks.filter(mark => mark.totalMarks >= (mark.passingMarks || 35)).length;
    const passRate = (passed / studentMarks.length) * 100;

    return { average: average.toFixed(2), highest, lowest, passRate: passRate.toFixed(1) };
  };

  const exportToCSV = () => {
    if (studentMarks.length === 0) {
      toast.error("No data to export");
      return;
    }

    const headers = ["Student Name", "Roll Number", "Total Marks", "Grade", "Status"];
    const csvContent = [
      headers.join(","),
      ...studentMarks.map(mark => [
        mark.studentName,
        mark.rollNumber,
        mark.totalMarks,
        mark.grade || "N/A",
        mark.totalMarks >= (mark.passingMarks || 35) ? "Pass" : "Fail"
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `marks_${selectedClass}_${selectedSection}_${selectedSubject}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const sortedAndFilteredMarks = studentMarks
    .filter(mark =>
      mark.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mark.rollNumber?.toString().includes(searchTerm)
    )
    .sort((a, b) => {
      let aValue, bValue;
      switch (sortBy) {
        case "name":
          aValue = a.studentName || "";
          bValue = b.studentName || "";
          break;
        case "rollNumber":
          aValue = a.rollNumber || 0;
          bValue = b.rollNumber || 0;
          break;
        case "marks":
          aValue = a.totalMarks || 0;
          bValue = b.totalMarks || 0;
          break;
        default:
          return 0;
      }
      
      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  const stats = calculateStats();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <FiBarChart3 className="text-indigo-500" />
                Admin Student Marks
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                View and analyze student marks across all classes and subjects
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={exportToCSV}
                disabled={studentMarks.length === 0}
                className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
              >
                <FiDownload className="w-4 h-4" />
                Export CSV
              </button>
              <button
                onClick={fetchExams}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors"
              >
                <FiRefreshCw className="w-4 h-4" />
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Class Selection */}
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

            {/* Section Selection */}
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

            {/* Exam Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Exam
              </label>
              <select
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="">Select Exam</option>
                {examData
                  .filter(exam => 
                    exam.classNames?.includes(selectedClass) && 
                    exam.sections?.includes(selectedSection)
                  )
                  .map(exam => (
                    <option key={exam.examId} value={exam.examId}>
                      {exam.name} - {exam.examType}
                    </option>
                  ))
                }
              </select>
            </div>

            {/* Subject Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                disabled={!selectedExam}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white disabled:opacity-50"
              >
                <option value="">Select Subject</option>
                {getExamSubjects().map(subject => (
                  <option key={subject.name} value={subject.name}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        {studentMarks.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-gradient-to-r from-blue-400 to-blue-600 rounded-lg p-4 text-white"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Average Marks</p>
                  <p className="text-2xl font-bold">{stats.average}</p>
                </div>
                <FiBarChart3 className="w-8 h-8 text-blue-200" />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gradient-to-r from-green-400 to-green-600 rounded-lg p-4 text-white"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">Highest Marks</p>
                  <p className="text-2xl font-bold">{stats.highest}</p>
                </div>
                <FiTrendingUp className="w-8 h-8 text-green-200" />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-r from-red-400 to-red-600 rounded-lg p-4 text-white"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-red-100 text-sm">Lowest Marks</p>
                  <p className="text-2xl font-bold">{stats.lowest}</p>
                </div>
                <FiTrendingDown className="w-8 h-8 text-red-200" />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-r from-purple-400 to-purple-600 rounded-lg p-4 text-white"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm">Pass Rate</p>
                  <p className="text-2xl font-bold">{stats.passRate}%</p>
                </div>
                <FiTrendingUp className="w-8 h-8 text-purple-200" />
              </div>
            </motion.div>
          </div>
        )}

        {/* Marks Table */}
        {selectedExam && selectedSubject && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Student Marks - {selectedSubject}
              </h3>
              <div className="flex gap-4">
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search students..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <select
                  value={`${sortBy}-${sortOrder}`}
                  onChange={(e) => {
                    const [field, order] = e.target.value.split('-');
                    setSortBy(field);
                    setSortOrder(order);
                  }}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="name-asc">Name (A-Z)</option>
                  <option value="name-desc">Name (Z-A)</option>
                  <option value="rollNumber-asc">Roll No. (Low-High)</option>
                  <option value="rollNumber-desc">Roll No. (High-Low)</option>
                  <option value="marks-desc">Marks (High-Low)</option>
                  <option value="marks-asc">Marks (Low-High)</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
              </div>
            ) : sortedAndFilteredMarks.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-700">
                      <th className="border border-gray-200 dark:border-gray-600 px-4 py-3 text-left text-sm font-medium text-gray-900 dark:text-white">
                        Student
                      </th>
                      <th className="border border-gray-200 dark:border-gray-600 px-4 py-3 text-left text-sm font-medium text-gray-900 dark:text-white">
                        Roll No.
                      </th>
                      <th className="border border-gray-200 dark:border-gray-600 px-4 py-3 text-center text-sm font-medium text-gray-900 dark:text-white">
                        Total Marks
                      </th>
                      <th className="border border-gray-200 dark:border-gray-600 px-4 py-3 text-center text-sm font-medium text-gray-900 dark:text-white">
                        Grade
                      </th>
                      <th className="border border-gray-200 dark:border-gray-600 px-4 py-3 text-center text-sm font-medium text-gray-900 dark:text-white">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedAndFilteredMarks.map((mark, index) => (
                      <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="border border-gray-200 dark:border-gray-600 px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={mark.studentImage?.url || "https://via.placeholder.com/40"}
                              alt={mark.studentName}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                            <span className="font-medium text-gray-900 dark:text-white">
                              {mark.studentName}
                            </span>
                          </div>
                        </td>
                        <td className="border border-gray-200 dark:border-gray-600 px-4 py-3 text-gray-900 dark:text-white">
                          {mark.rollNumber}
                        </td>
                        <td className="border border-gray-200 dark:border-gray-600 px-4 py-3 text-center">
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {mark.totalMarks || 0}
                          </span>
                        </td>
                        <td className="border border-gray-200 dark:border-gray-600 px-4 py-3 text-center">
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                            {mark.grade || "N/A"}
                          </span>
                        </td>
                        <td className="border border-gray-200 dark:border-gray-600 px-4 py-3 text-center">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            (mark.totalMarks || 0) >= (mark.passingMarks || 35)
                              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                              : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                          }`}>
                            {(mark.totalMarks || 0) >= (mark.passingMarks || 35) ? "Pass" : "Fail"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <FiEye className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400">
                  No marks found for the selected criteria
                </p>
              </div>
            )}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default AdminStudentMarks;
