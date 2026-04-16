import React, { useState, useEffect } from "react";
import { useStateContext } from "../../contexts/ContextProvider";
import axios from "axios";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { FiUsers, FiBookOpen, FiPlus, FiTrash2, FiSave } from "react-icons/fi";
import PageHeaderWithBreadcrumb from "../../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../../Dynamic/BreadcrumbList";
import { API_CONFIG } from "../../config/apiConfig";
import { FormControl, Select, MenuItem } from "@mui/material";

const AdminCoScholasticMarks = () => {
    const session = JSON.parse(localStorage.getItem("session"))
    const { setIsLoader } = useStateContext();
    const authToken = localStorage.getItem("token");

    const [submittedData, setSubmittedData] = useState([]);
    const [selectedExam, setSelectedExam] = useState(null);
    const [selectedClass, setSelectedClass] = useState("");
    const [selectedSection, setSelectedSection] = useState("");
    const [examData, setExamData] = useState([]);
    const [newActivity, setNewActivity] = useState("");
    const [selectedStudents, setSelectedStudents] = useState([]);
    const [activities, setActivities] = useState([
        "Sports",
        "Music",
        "Dance",
        "Art & Craft",
        "Drama",
        "Public Speaking",
        "Leadership",
        "Community Service",
        "Environmental Awareness",
        "Computer Skills"
    ]);

    // Dynamic classes and sections from API
    const [availableClasses, setAvailableClasses] = useState([]);
    const [availableSections, setAvailableSections] = useState([]);

    const gradeOptions = ["A+", "A", "B+", "B", "C+", "C", "D", "E"];

    useEffect(() => {
        fetchClasses();
    }, []);

    useEffect(() => {
        if (selectedClass && selectedSection) {
            fetchExams();
            fetchStudents();
        }
    }, [selectedClass, selectedSection]);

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

    const fetchExams = async () => {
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

    const fetchStudents = async () => {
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
                const studentsWithGrades = response.data.students.data.map(student => ({
                    ...student,
                    coScholasticGrades: activities.reduce((acc, activity) => {
                        acc[activity] = "";
                        return acc;
                    }, {})
                }));
                setSubmittedData(studentsWithGrades);
            }
        } catch (error) {
            console.error("Error fetching students:", error);
        }
    };

    const handleClassChange = (event) => {
        const className = event.target.value;
        setSelectedClass(className);
        setSelectedSection("");
        setSelectedExam(null);
        setSubmittedData([]);
        setSelectedStudents([]);
    };

    const handleSectionChange = (event) => {
        const section = event.target.value;
        setSelectedSection(section);
        setSelectedExam(null);
        setSubmittedData([]);
        setSelectedStudents([]);
    };

    const handleExamChange = (event) => {
        const selectedExamId = event.target.value;
        const exam = examData.find((e) => e.examId === selectedExamId);
        setSelectedExam(exam);
    };

    const handleStudentSelection = (studentId) => {
        setSelectedStudents(prev => {
            if (prev.includes(studentId)) {
                return prev.filter(id => id !== studentId);
            } else {
                return [...prev, studentId];
            }
        });
    };

    const handleSelectAllStudents = () => {
        if (selectedStudents.length === submittedData.length) {
            setSelectedStudents([]);
        } else {
            setSelectedStudents(submittedData.map(student => student.studentId));
        }
    };

    const handleGradeChange = (studentId, activity, grade) => {
        setSubmittedData(prev => prev.map(student => {
            if (student.studentId === studentId) {
                return {
                    ...student,
                    coScholasticGrades: {
                        ...student.coScholasticGrades,
                        [activity]: grade
                    }
                };
            }
            return student;
        }));
    };

    const addNewActivity = () => {
        if (newActivity.trim() && !activities.includes(newActivity.trim())) {
            const updatedActivities = [...activities, newActivity.trim()];
            setActivities(updatedActivities);
            
            // Add the new activity to all students' grade objects
            setSubmittedData(prev => prev.map(student => ({
                ...student,
                coScholasticGrades: {
                    ...student.coScholasticGrades,
                    [newActivity.trim()]: ""
                }
            })));
            
            setNewActivity("");
            toast.success("New activity added successfully!");
        } else {
            toast.warning("Activity already exists or is empty!");
        }
    };

    const removeActivity = (activityToRemove) => {
        const updatedActivities = activities.filter(activity => activity !== activityToRemove);
        setActivities(updatedActivities);
        
        // Remove the activity from all students' grade objects
        setSubmittedData(prev => prev.map(student => {
            const updatedGrades = { ...student.coScholasticGrades };
            delete updatedGrades[activityToRemove];
            return {
                ...student,
                coScholasticGrades: updatedGrades
            };
        }));
        
        toast.success("Activity removed successfully!");
    };

    const handleSubmit = async () => {
        if (!selectedExam) {
            toast.error("Please select an exam first!");
            return;
        }

        if (selectedStudents.length === 0) {
            toast.error("Please select at least one student!");
            return;
        }

        setIsLoader(true);

        const coScholasticData = selectedStudents.map(studentId => {
            const student = submittedData.find(s => s.studentId === studentId);
            return {
                studentId: studentId,
                className: selectedClass,
                section: selectedSection,
                examId: selectedExam.examId,
                coScholasticGrades: student.coScholasticGrades
            };
        });

        try {
            const response = await axios.post(
                `${API_CONFIG.API_URL}/marks/coScholasticMarks`,
                {
                    examId: selectedExam.examId,
                    studentsData: coScholasticData
                },
                {
                    withCredentials: true,
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            if (response?.data) {
                toast.success("Co-scholastic marks submitted successfully!");
                // Reset grades for selected students
                setSubmittedData(prev => prev.map(student => {
                    if (selectedStudents.includes(student.studentId)) {
                        return {
                            ...student,
                            coScholasticGrades: activities.reduce((acc, activity) => {
                                acc[activity] = "";
                                return acc;
                            }, {})
                        };
                    }
                    return student;
                }));
                setSelectedStudents([]);
            }
        } catch (error) {
            console.error("Error submitting co-scholastic marks:", error);
            toast.error("Error submitting co-scholastic marks.");
        } finally {
            setIsLoader(false);
        }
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
                    title="Admin Co-Scholastic Marks"
                />
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                    Manage co-scholastic activities and grades for students across all classes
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
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Students</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{submittedData.length}</p>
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
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Selected Students</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{selectedStudents.length}</p>
                        </div>
                        <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                            <FiUsers className="w-6 h-6 text-purple-600 dark:text-purple-400" />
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
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Activities</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{activities.length}</p>
                        </div>
                        <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full">
                            <FiPlus className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Class and Section Selection */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 border border-gray-200 dark:border-gray-700"
            >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Class & Section Selection
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                            Select Exam <span className="text-red-500">*</span>
                        </label>
                        <FormControl fullWidth size="small">
                            <Select
                                value={selectedExam?.examId || ""}
                                onChange={handleExamChange}
                                displayEmpty
                                disabled={!selectedClass || !selectedSection}
                                className="bg-white dark:bg-gray-700"
                            >
                                <MenuItem value="">-- Select an Exam --</MenuItem>
                                {examData?.map((exam) => (
                                    <MenuItem key={exam.examId} value={exam.examId}>
                                        📝 {exam.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </div>
                </div>
            </motion.div>

            {/* Activity Management */}
            {selectedClass && selectedSection && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 border border-gray-200 dark:border-gray-700"
                >
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Activity Management
                    </h3>

                    {/* Add New Activity */}
                    <div className="flex gap-2 mb-4">
                        <input
                            type="text"
                            value={newActivity}
                            onChange={(e) => setNewActivity(e.target.value)}
                            placeholder="Enter new activity name"
                            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            onKeyPress={(e) => e.key === 'Enter' && addNewActivity()}
                        />
                        <button
                            onClick={addNewActivity}
                            className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg"
                        >
                            <FiPlus className="w-4 h-4" />
                            Add Activity
                        </button>
                    </div>

                    {/* Current Activities */}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
                        {activities.map((activity, index) => (
                            <div
                                key={index}
                                className="flex items-center justify-between bg-gray-100 dark:bg-gray-700 rounded-lg px-3 py-2"
                            >
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">
                                    {activity}
                                </span>
                                <button
                                    onClick={() => removeActivity(activity)}
                                    className="ml-2 text-red-500 hover:text-red-700 transition-colors"
                                    title="Remove activity"
                                >
                                    <FiTrash2 className="w-3 h-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                </motion.div>
            )}

            {/* Student Grading Table */}
            {selectedClass && selectedSection && selectedExam && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
                >
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex justify-between items-center">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    Co-Scholastic Grading - Class {selectedClass}-{selectedSection}
                                </h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                    Exam: {selectedExam.name} | Activities: {activities.length}
                                </p>
                            </div>
                            <div className="flex items-center space-x-4">
                                <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                    <input
                                        type="checkbox"
                                        checked={selectedStudents.length === submittedData.length && submittedData.length > 0}
                                        onChange={handleSelectAllStudents}
                                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span>Select All</span>
                                </label>
                                <button
                                    onClick={handleSubmit}
                                    disabled={selectedStudents.length === 0}
                                    className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 text-white px-6 py-2 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg disabled:transform-none disabled:cursor-not-allowed"
                                >
                                    <FiSave className="w-4 h-4" />
                                    Save Grades ({selectedStudents.length})
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                                    <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600 sticky left-0 bg-gray-100 dark:bg-gray-700">
                                        Select
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600 sticky left-12 bg-gray-100 dark:bg-gray-700">
                                        Student Name
                                    </th>
                                    {activities.map((activity) => (
                                        <th
                                            key={activity}
                                            className="px-4 py-3 text-center font-semibold border-b border-gray-200 dark:border-gray-600 min-w-[120px]"
                                        >
                                            {activity}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800">
                                {submittedData.map((student, index) => (
                                    <tr
                                        key={student.studentId}
                                        className={`border-b border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150 ${
                                            index % 2 === 0 ? 'bg-gray-50/50 dark:bg-gray-700/50' : ''
                                        }`}
                                    >
                                        <td className="px-4 py-3 sticky left-0 bg-white dark:bg-gray-800">
                                            <input
                                                type="checkbox"
                                                checked={selectedStudents.includes(student.studentId)}
                                                onChange={() => handleStudentSelection(student.studentId)}
                                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                            />
                                        </td>
                                        <td className="px-4 py-3 sticky left-12 bg-white dark:bg-gray-800">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-8 h-8 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center text-xs font-medium text-gray-600 dark:text-gray-300">
                                                    {student.studentName?.charAt(0)?.toUpperCase() || '?'}
                                                </div>
                                                <span className="font-medium text-gray-900 dark:text-white">{student.studentName}</span>
                                            </div>
                                        </td>
                                        {activities.map((activity) => (
                                            <td key={`${student.studentId}-${activity}`} className="px-4 py-3 text-center">
                                                <FormControl size="small" className="min-w-[100px]">
                                                    <Select
                                                        value={student.coScholasticGrades[activity] || ""}
                                                        onChange={(e) => handleGradeChange(student.studentId, activity, e.target.value)}
                                                        displayEmpty
                                                        className="bg-white dark:bg-gray-700"
                                                    >
                                                        <MenuItem value="">--</MenuItem>
                                                        {gradeOptions.map((grade) => (
                                                            <MenuItem key={grade} value={grade}>
                                                                {grade}
                                                            </MenuItem>
                                                        ))}
                                                    </Select>
                                                </FormControl>
                                            </td>
                                        ))}
                                    </tr>
                                ))}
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
                        Please select a class and section to start managing co-scholastic activities.
                    </p>
                </motion.div>
            )}
        </div>
    );
};

export default AdminCoScholasticMarks;
