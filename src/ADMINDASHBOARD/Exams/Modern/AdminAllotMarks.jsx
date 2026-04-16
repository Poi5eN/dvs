import React, { useState, useEffect } from "react";
import { useStateContext } from "../../../contexts/ContextProvider";
import axios from "axios";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { 
  FiUsers, 
  FiBookOpen, 
  FiEdit3, 
  FiSave, 
  FiRefreshCw,
  FiFilter,
  FiSearch,
  FiCheckCircle
} from "react-icons/fi";
import { API_CONFIG } from "../../../config/apiConfig";

const AdminAllotMarks = () => {
  const { currentColor, setIsLoader } = useStateContext();
  const authToken = localStorage.getItem("token");
  const session = JSON.parse(localStorage.getItem("session"));

  const [examData, setExamData] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedAssessments, setSelectedAssessments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [students, setStudents] = useState([]);
  const [studentMarks, setStudentMarks] = useState({});
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Co-scholastic exam states
  const [coScholasticExams, setCoScholasticExams] = useState([]);
  const [selectedCoScholasticExam, setSelectedCoScholasticExam] = useState(null);
  const [isCoScholasticMode, setIsCoScholasticMode] = useState(false);
  const [selectedCoScholasticAreas, setSelectedCoScholasticAreas] = useState([]);

  const classes = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
  const sections = ["A", "B", "C", "D", "E"];

  useEffect(() => {
    fetchExams();
  }, []);

  // Fetch co-scholastic exams when exam changes
  useEffect(() => {
    if (selectedExam) {
      fetchCoScholasticExams();
    }
  }, [selectedExam]);

  useEffect(() => {
    if (selectedClass && selectedSection) {
      fetchStudents();
    }
  }, [selectedClass, selectedSection]);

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

  const fetchCoScholasticExams = async () => {
    if (!selectedExam?.examId) return;

    try {
      const response = await axios.get(
        `${API_CONFIG.API_URL}/adminRoute/coscholastic-exam?examId=${selectedExam.examId}`,
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );
      setCoScholasticExams(response?.data?.coScholasticExams || []);
    } catch (error) {
      console.error("Error fetching co-scholastic exams:", error);
      toast.error("Failed to fetch co-scholastic exams");
    }
  };

  const fetchStudents = async () => {
    if (!selectedClass || !selectedSection) return;

    setLoading(true);
    try {
      const response = await axios.get(
        `${API_CONFIG.API_URL}/adminRoute/students?className=${selectedClass}&section=${selectedSection}&session=${session}`,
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

  const handleCoScholasticExamChange = (examId) => {
    const exam = coScholasticExams.find(e => e.coScholasticExamId === examId);
    setSelectedCoScholasticExam(exam);
    setSelectedCoScholasticAreas([]);
    setStudentMarks({});

    // When co-scholastic exam is selected, auto-switch to co-scholastic mode
    if (exam) {
      setIsCoScholasticMode(true);
    }
  };

  const handleCoScholasticAreaToggle = (areaName) => {
    setSelectedCoScholasticAreas(prev =>
      prev.includes(areaName)
        ? prev.filter(name => name !== areaName)
        : [...prev, areaName]
    );
  };

  const handleExamChange = (examId) => {
    const exam = examData.find(e => e.examId === examId);
    setSelectedExam(exam);
    setSelectedSubject(null);
    setSelectedAssessments([]);
    setSubjects(exam?.subjects || []);
    setStudentMarks({});
  };

  const handleSubjectChange = (subjectName) => {
    const subject = selectedExam.subjects.find(s => s.name === subjectName);
    setSelectedSubject(subject);
    setSelectedAssessments([]);
    setAssessments(subject?.assessments || []);
    setStudentMarks({});
  };

  const handleAssessmentToggle = (assessmentId) => {
    setSelectedAssessments(prev => 
      prev.includes(assessmentId)
        ? prev.filter(id => id !== assessmentId)
        : [...prev, assessmentId]
    );
  };

  const handleMarksChange = (studentId, assessmentId, marks) => {
    setStudentMarks(prev => ({
      ...prev,
      [`${studentId}-${assessmentId}`]: marks
    }));
  };

  const handleSubmitMarks = async () => {
    if (!selectedExam || !selectedSubject || selectedAssessments.length === 0) {
      toast.error("Please select exam, subject, and assessments");
      return;
    }

    setLoading(true);
    try {
      const marksData = Object.entries(studentMarks).map(([key, marks]) => {
        const [studentId, assessmentId] = key.split('-');
        return {
          studentId,
          assessmentId,
          marks: parseFloat(marks) || 0
        };
      });

      const response = await axios.post(
        `${API_CONFIG.API_URL}/exam/marks`,
        {
          examId: selectedExam.examId,
          subjectName: selectedSubject.name,
          className: selectedClass,
          section: selectedSection,
          marks: marksData
        },
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      if (response?.data?.success) {
        toast.success("Marks submitted successfully!");
        setStudentMarks({});
      }
    } catch (error) {
      console.error("Error submitting marks:", error);
      toast.error("Failed to submit marks");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitCoScholasticMarks = async () => {
    if (!selectedCoScholasticExam) {
      toast.error("Please select a co-scholastic exam");
      return;
    }

    if (selectedCoScholasticAreas.length === 0) {
      toast.error("Please select at least one co-scholastic area to evaluate");
      return;
    }

    // Filter out students with no marks entered
    const studentsWithMarks = students.filter(student =>
      selectedCoScholasticAreas.some(areaName =>
        studentMarks[`${student.studentId}-${areaName}`]?.trim()
      )
    );

    if (studentsWithMarks.length === 0) {
      toast.error("No marks entered for any students");
      return;
    }

    setLoading(true);
    try {
      // Prepare co-scholastic marks data
      const studentsMarks = studentsWithMarks.map(student => {
        const marks = selectedCoScholasticAreas
          .filter(areaName => studentMarks[`${student.studentId}-${areaName}`]?.trim())
          .map(areaName => ({
            areaName: areaName,
            grade: studentMarks[`${student.studentId}-${areaName}`].trim().toUpperCase()
          }));

        return {
          studentId: student.studentId,
          className: selectedClass,
          section: selectedSection,
          coScholasticMarks: marks
        };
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
                <FiEdit3 className="text-blue-500" />
                Admin Marks Allocation
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Allocate marks for students across all classes and sections
              </p>
            </div>
            <button
              onClick={fetchExams}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <FiRefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Class Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Class
              </label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white z-50"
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
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white z-50"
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
                value={selectedExam?.examId || ""}
                onChange={(e) => handleExamChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white z-50"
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
                value={selectedSubject?.name || ""}
                onChange={(e) => handleSubjectChange(e.target.value)}
                disabled={!selectedExam}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white disabled:opacity-50"
              >
                <option value="">Select Subject</option>
                {subjects.map(subject => (
                  <option key={subject.name} value={subject.name}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Co-Scholastic Exam Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Co-Scholastic Exam
              </label>
              <select
                value={selectedCoScholasticExam?.coScholasticExamId || ""}
                onChange={(e) => handleCoScholasticExamChange(e.target.value)}
                disabled={!selectedExam}
                className="w-full px-3 py-2 border border-purple-300 dark:border-purple-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white disabled:opacity-50"
              >
                <option value="">Select Co-Scholastic Exam</option>
                {coScholasticExams.map(exam => (
                  <option key={exam.coScholasticExamId} value={exam.coScholasticExamId}>
                    🏆 {exam.name} - Term {exam.term}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Show selected exam details */}
          {selectedExam && (
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg border border-blue-200 dark:border-blue-700">
              <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
                Selected: 📚 {selectedExam.name} - {selectedExam.examType} - Term {selectedExam.term}
              </span>
              {selectedCoScholasticExam && (
                <span className="ml-4 text-sm font-medium text-purple-800 dark:text-purple-200">
                  | 🏆 {selectedCoScholasticExam.name} - Term {selectedCoScholasticExam.term}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Co-Scholastic Exam Selection - integrated with filters */}
        {selectedExam && coScholasticExams.length > 0 && (
          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl shadow-lg mb-6 border border-purple-200 dark:border-purple-800">
            <div className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <FiBookOpen className="text-purple-600" size={20} />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Co-Scholastic Evaluation
                </h3>
                <span className="text-sm text-purple-600 bg-purple-100 dark:bg-purple-800 px-2 py-1 rounded">
                  Link to {selectedExam.name}
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Co-Scholastic Exam Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Academic Exam Link <span className="text-blue-600">*</span>
                  </label>
                  <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded border border-blue-200 dark:border-blue-700">
                    <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
                      📚 {selectedExam.name}
                    </span>
                    <br />
                    <span className="text-xs text-blue-600 dark:text-blue-400">
                      {selectedExam.examType} - {selectedExam.term}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Parent exam for co-scholastic evaluation
                  </p>
                </div>

                {/* Co-Scholastic Exam Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Select Co-Scholastic Exam <span className="text-purple-600">*</span>
                  </label>
                  <select
                    value={selectedCoScholasticExam?.coScholasticExamId || ""}
                    onChange={(e) => handleCoScholasticExamChange(e.target.value)}
                    className="w-full px-3 py-2 border border-purple-300 dark:border-purple-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white z-50"
                  >
                    <option value="">--- Select Co-Scholastic Exam ---</option>
                    {coScholasticExams.map(exam => (
                      <option key={exam.coScholasticExamId} value={exam.coScholasticExamId}>
                        🏆 {exam.name} - Term {exam.term}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Choose which co-scholastic exam to evaluate
                  </p>
                </div>

                {/* Unify Mode Toggle */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Evaluation Mode
                  </label>
                  <button
                    onClick={() => setIsCoScholasticMode(!isCoScholasticMode)}
                    className={`w-full px-4 py-2 rounded-lg font-medium transition-colors ${
                      isCoScholasticMode
                        ? 'bg-purple-600 text-white hover:bg-purple-700'
                        : 'bg-gray-200 text-gray-700 dark:bg-gray-600 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-500'
                    }`}
                  >
                    {isCoScholasticMode ? '🎯 Co-Scholastic Mode' : '📚 Scholastic Mode'}
                  </button>
                  <p className="text-xs text-gray-500 mt-1">
                    Switch between evaluation modes
                  </p>
                </div>
              </div>

              {selectedCoScholasticExam && (
                <div className="mt-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-purple-200 dark:border-purple-700">
                  <p className="text-sm font-medium text-purple-800 dark:text-purple-200 mb-3">
                    📋 Co-Scholastic Areas to Evaluate for: <span className="font-semibold">{selectedCoScholasticExam.name}</span>
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {(selectedCoScholasticExam.areas || []).map((area, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-2 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-sm rounded border border-purple-300 dark:border-purple-600 flex items-center gap-2"
                      >
                        <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                        {area.name}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Assessment Selection */}
        {selectedSubject && assessments.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Select Assessments
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {assessments.map(assessment => (
                <label
                  key={assessment.assessmentId}
                  className="flex items-center space-x-3 p-3 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedAssessments.includes(assessment.assessmentId)}
                    onChange={() => handleAssessmentToggle(assessment.assessmentId)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {assessment.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Max: {assessment.totalMarks} | Pass: {assessment.passingMarks}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </motion.div>
        )}

        {/* Co-Scholastic Areas Selection */}
        {selectedCoScholasticExam && selectedCoScholasticExam.areas && selectedCoScholasticExam.areas.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-purple-50 dark:bg-purple-900/20 rounded-xl shadow-lg p-6 mb-6 border border-purple-200 dark:border-purple-800"
          >
            <h3 className="text-lg font-semibold text-purple-900 dark:text-purple-200 mb-4 flex items-center gap-2">
              <FiBookOpen className="text-purple-600" />
              Select Co-Scholastic Areas
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {selectedCoScholasticExam.areas.map((area, index) => (
                <label
                  key={index}
                  className="flex items-center space-x-3 p-3 bg-white dark:bg-gray-800 border border-purple-200 dark:border-purple-700 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/20 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedCoScholasticAreas.includes(area.name)}
                    onChange={() => handleCoScholasticAreaToggle(area.name)}
                    className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                  />
                  <div>
                    <p className="font-medium text-purple-900 dark:text-purple-200">
                      {area.name}
                    </p>
                    <p className="text-sm text-purple-600 dark:text-purple-400">
                      Grade: A+ to E
                    </p>
                  </div>
                </label>
              ))}
            </div>
            <div className="mt-4 p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <p className="text-sm text-purple-800 dark:text-purple-200">
                <strong>Selected Areas ({selectedCoScholasticAreas.length}):</strong>{' '}
                {selectedCoScholasticAreas.length > 0
                  ? selectedCoScholasticAreas.join(', ')
                  : 'None selected'}
              </p>
            </div>
          </motion.div>
        )}

        {/* Students and Marks Entry - Scholastic Mode */}
        {selectedAssessments.length > 0 && filteredStudents.length > 0 && !isCoScholasticMode && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                📚 Enter Scholastic Marks for Students
              </h3>
              <div className="flex gap-4">
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search students..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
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
                  Submit Scholastic Marks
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
                    {selectedAssessments.map(assessmentId => {
                      const assessment = assessments.find(a => a.assessmentId === assessmentId);
                      return (
                        <th
                          key={assessmentId}
                          className="border border-gray-200 dark:border-gray-600 px-4 py-3 text-center text-sm font-medium text-gray-900 dark:text-white"
                        >
                          {assessment?.name}
                          <br />
                          <span className="text-xs text-gray-500">
                            (Max: {assessment?.totalMarks})
                          </span>
                        </th>
                      );
                    })}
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
                      {selectedAssessments.map(assessmentId => {
                        const assessment = assessments.find(a => a.assessmentId === assessmentId);
                        return (
                          <td
                            key={assessmentId}
                            className="border border-gray-200 dark:border-gray-600 px-4 py-3"
                          >
                            <input
                              type="number"
                              min="0"
                              max={assessment?.totalMarks || 100}
                              value={studentMarks[`${student.studentId}-${assessmentId}`] || ""}
                              onChange={(e) => handleMarksChange(student.studentId, assessmentId, e.target.value)}
                              className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-center"
                              placeholder="0"
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Students and Marks Entry - Co-Scholastic Mode */}
        {isCoScholasticMode && selectedCoScholasticExam && selectedCoScholasticExam.areas && selectedCoScholasticExam.areas.length > 0 && filteredStudents.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-purple-50 dark:bg-purple-900/10 rounded-xl shadow-lg p-6 border-2 border-purple-200 dark:border-purple-800"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-purple-900 dark:text-purple-200">
                🏆 Enter Co-Scholastic Marks: {selectedCoScholasticExam.name}
              </h3>
              <div className="flex gap-4">
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search students..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-purple-300 dark:border-purple-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <button
                  onClick={handleSubmitCoScholasticMarks}
                  disabled={loading}
                  className="flex items-center gap-2 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <FiSave className="w-4 h-4" />
                  )}
                  Submit Co-Scholastic Marks
                </button>
              </div>
            </div>

            <div className="mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-purple-200 dark:border-purple-700">
              <h4 className="font-medium text-purple-900 dark:text-purple-200 mb-2">Assessment Areas:</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {selectedCoScholasticExam.areas.map((area, index) => (
                  <span key={index} className="px-3 py-2 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 text-sm rounded border">
                    {area.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-purple-300 dark:border-purple-600">
                <thead>
                  <tr className="bg-purple-100 dark:bg-purple-900">
                    <th className="border border-purple-300 dark:border-purple-600 px-4 py-3 text-left text-sm font-medium text-purple-900 dark:text-purple-200">
                      Student
                    </th>
                    <th className="border border-purple-300 dark:border-purple-600 px-4 py-3 text-left text-sm font-medium text-purple-900 dark:text-purple-200">
                      Roll No.
                    </th>
                    {selectedCoScholasticAreas.map((areaName, areaIndex) => (
                      <th
                        key={areaIndex}
                        className="border border-purple-300 dark:border-purple-600 px-4 py-3 text-center text-sm font-medium text-purple-900 dark:text-purple-200 min-w-32"
                      >
                        {areaName}
                        <br />
                        <span className="text-xs text-purple-600 dark:text-purple-400">
                          (Grade: A+ to E)
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map(student => (
                    <tr key={student.studentId} className="hover:bg-purple-50 dark:hover:bg-purple-900/20">
                      <td className="border border-purple-300 dark:border-purple-600 px-4 py-3">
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
                      <td className="border border-purple-300 dark:border-purple-600 px-4 py-3 text-gray-900 dark:text-white">
                        {student.rollNumber}
                      </td>
                      {selectedCoScholasticAreas.map((areaName, areaIndex) => (
                        <td
                          key={areaIndex}
                          className="border border-purple-300 dark:border-purple-600 px-4 py-3"
                        >
                          <select
                            value={studentMarks[`${student.studentId}-${areaName}`] || ""}
                            onChange={(e) => handleMarksChange(student.studentId, areaName, e.target.value)}
                            className="w-full px-2 py-1 border border-purple-300 dark:border-purple-600 rounded focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white text-center"
                          >
                            <option value="">Select</option>
                            {['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'E'].map(grade => (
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

export default AdminAllotMarks;
