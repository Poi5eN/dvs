import React, { useState, useEffect } from "react";
import { useStateContext } from "../../../contexts/ContextProvider";
import axios from "axios";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import {
  FiAward,
  FiStar,
  FiSave,
  FiRefreshCw,
  FiSearch,
  FiTrendingUp,
  FiTarget
} from "react-icons/fi";
import { API_CONFIG } from "../../../config/apiConfig";

const AdminCoScholasticMarks = () => {
  const { currentColor, setIsLoader } = useStateContext();
  const authToken = localStorage.getItem("token");
  const session = JSON.parse(localStorage.getItem("session"));

  const [coScholasticExams, setCoScholasticExams] = useState([]);
  const [selectedCoScholasticExam, setSelectedCoScholasticExam] = useState(null);
  const [students, setStudents] = useState([]);
  const [studentMarks, setStudentMarks] = useState({});
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const classes = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
  const sections = ["A", "B", "C", "D", "E"];
  const grades = ["A+", "A", "B+", "B", "C+", "C", "D", "E"];

  useEffect(() => {
    fetchCoScholasticExams();
  }, []);

  useEffect(() => {
    if (selectedCoScholasticExam && students.length > 0) {
      // Initialize co-scholastic marks for all students with the areas from selected exam
      const initialMarks = {};
      students.forEach(student => {
        selectedCoScholasticExam.areas.forEach(area => {
          initialMarks[`${student.studentId}-${area.name}`] = "";
        });
      });
      setStudentMarks(initialMarks);
    }
  }, [selectedCoScholasticExam, students]);

  const fetchCoScholasticExams = async () => {
    setIsLoader(true);
    try {
      const response = await axios.get(
        `${API_CONFIG.API_URL}/adminRoute/coscholastic-exam`,
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );
      setCoScholasticExams(response?.data?.coScholasticExams || []);
    } catch (error) {
      console.error("Error fetching co-scholastic exams:", error);
      toast.error("Failed to fetch co-scholastic exams");
    } finally {
      setIsLoader(false);
    }
  };

  const handleCoScholasticExamChange = (event) => {
    const examId = event.target.value;
    const exam = coScholasticExams.find(e => e.coScholasticExamId === examId);
    setSelectedCoScholasticExam(exam);

    if (exam) {
      // Fetch students for the exam's class and section
      fetchStudentsForExam(exam.className, exam.section);
    }
  };

  const fetchStudentsForExam = async (className, section) => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${API_CONFIG.API_URL}/adminRoute/students?className=${className}&section=${section}&session=${session}`,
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

  const handleMarkChange = (studentId, areaName, grade) => {
    setStudentMarks(prev => ({
      ...prev,
      [`${studentId}-${areaName}`]: grade
    }));
  };

  const handleSubmitMarks = async () => {
    if (!selectedCoScholasticExam) {
      toast.error("Please select a co-scholastic exam");
      return;
    }

    // Filter out unselected students (students that have no grades entered)
    const selectedStudents = students.filter(student => {
      return selectedCoScholasticExam.areas.some(area =>
        studentMarks[`${student.studentId}-${area.name}`] !== ""
      );
    });

    if (selectedStudents.length === 0) {
      toast.error("No marks entered for any students");
      return;
    }

    setLoading(true);
    try {
      // Prepare marks data
      const studentsMarks = [];
      selectedStudents.forEach(student => {
        const marks = selectedCoScholasticExam.areas.map(area => ({
          areaName: area.name,
          grade: studentMarks[`${student.studentId}-${area.name}`] || ""
        }));

        studentsMarks.push({
          studentId: student.studentId,
          className: selectedCoScholasticExam.className,
          section: selectedCoScholasticExam.section,
          coScholasticMarks: marks
        });
      });

      const response = await axios.put(
        `${API_CONFIG.API_URL}/marks/coscholastic-marks/bulkupload`,
        {
          coScholasticExamId: selectedCoScholasticExam.coScholasticExamId,
          studentsMarks: studentsMarks
        },
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      if (response?.data?.success) {
        toast.success("Co-scholastic marks submitted successfully!");
        setStudentMarks({});
      }
    } catch (error) {
      console.error("Error submitting co-scholastic marks:", error);
      toast.error("Failed to submit co-scholastic marks");
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(student =>
    student.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.rollNumber?.toString().includes(searchTerm)
  );

  const getGradeColor = (grade) => {
    const colors = {
      "A+": "bg-green-500",
      "A": "bg-green-400",
      "B+": "bg-blue-500",
      "B": "bg-blue-400",
      "C+": "bg-yellow-500",
      "C": "bg-yellow-400",
      "D": "bg-orange-500",
      "E": "bg-red-500"
    };
    return colors[grade] || "bg-gray-400";
  };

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
                <FiAward className="text-purple-500" />
                Admin Co-Scholastic Marks
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Assign co-scholastic grades for students across all classes
              </p>
            </div>
            <button
              onClick={fetchCoScholasticExams}
              className="flex items-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
            >
              <FiRefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 gap-4">
            {/* Co-Scholastic Exam Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Select Co-Scholastic Exam <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedCoScholasticExam?.coScholasticExamId || ""}
                onChange={handleCoScholasticExamChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="">Select Co-Scholastic Exam</option>
                {coScholasticExams.map(exam => (
                  <option key={exam.coScholasticExamId} value={exam.coScholasticExamId}>
                    🏆 {exam.name} - {exam.className} {exam.section} ({exam.term})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Grade Legend */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Grade Scale
          </h3>
          <div className="flex flex-wrap gap-2">
            {grades.map(grade => (
              <div
                key={grade}
                className={`px-3 py-1 rounded-full text-white text-sm font-medium ${getGradeColor(grade)}`}
              >
                {grade}
              </div>
            ))}
          </div>
        </div>

        {/* Students and Marks Entry */}
        {selectedCoScholasticExam && filteredStudents.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Assign Co-Scholastic Grades
              </h3>
              <div className="flex gap-4">
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search students..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <button
                  onClick={handleSubmitMarks}
                  disabled={loading}
                  className="flex items-center gap-2 px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <FiSave className="w-4 h-4" />
                  )}
                  Submit Grades
                </button>
              </div>
            </div>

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
                    {selectedCoScholasticExam.areas.map(area => (
                      <th
                        key={area.name}
                        className="border border-gray-200 dark:border-gray-600 px-4 py-3 text-center text-sm font-medium text-gray-900 dark:text-white min-w-32"
                      >
                        {area.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map(student => (
                    <tr key={student.studentId} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="border border-gray-200 dark:border-gray-600 px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={student.studentImage?.url || "https://via.placeholder.com/40"}
                            alt={student.studentName}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <span className="font-medium text-gray-900 dark:text-white">
                            {student.studentName}
                          </span>
                        </div>
                      </td>
                      <td className="border border-gray-200 dark:border-gray-600 px-4 py-3 text-gray-900 dark:text-white">
                        {student.rollNumber}
                      </td>
                      {selectedCoScholasticExam.areas.map(area => (
                        <td
                          key={area.name}
                          className="border border-gray-200 dark:border-gray-600 px-4 py-3"
                        >
                          <select
                            value={studentMarks[`${student.studentId}-${area.name}`] || ""}
                            onChange={(e) => handleMarkChange(student.studentId, area.name, e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white text-center"
                          >
                            <option value="">Select</option>
                            {grades.map(grade => (
                              <option key={grade} value={grade}>{grade}</option>
                            ))}
                          </select>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default AdminCoScholasticMarks;
