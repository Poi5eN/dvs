import React, { useState, useEffect } from "react";
import { useStateContext } from "../../contexts/ContextProvider";
import {
    FormControl,
    Select,
    MenuItem,
    Checkbox
} from "@mui/material";
import axios from "axios";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { FiUsers, FiBookOpen, FiCheckCircle, FiSettings } from "react-icons/fi";
import PageHeaderWithBreadcrumb from "../../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../../Dynamic/BreadcrumbList";
import { API_CONFIG } from "../../config/apiConfig";

const AdminAllotMarks = () => {
    const { setIsLoader } = useStateContext();
    const authToken = localStorage.getItem("token");

    const [submittedData, setSubmittedData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [selectedExam, setSelectedExam] = useState(null);
    const [selectedSubjects, setSelectedSubjects] = useState([]);
    const [selectedAssessments, setSelectedAssessments] = useState({});
    const [selectedClass, setSelectedClass] = useState("");
    const [selectedSection, setSelectedSection] = useState("");
    const [subjects, setSubjects] = useState([]);
    const [assessments, setAssessments] = useState({});
    const [selectAll, setSelectAll] = useState(false);
    const [examData, setExamData] = useState([]);
    const [studentMarks, setStudentMarks] = useState({});
    const [existingMarksLoaded, setExistingMarksLoaded] = useState(false);

    // Co-scholastic states
    const [coScholasticExams, setCoScholasticExams] = useState([]);
    const [selectedCoScholasticExam, setSelectedCoScholasticExam] = useState(null);
    const [selectedCoScholasticAreas, setSelectedCoScholasticAreas] = useState([]);
    const [isCoScholasticMode, setIsCoScholasticMode] = useState(false);

    // Filter and sort states
    const [searchTerm, setSearchTerm] = useState("");
    const [sortBy, setSortBy] = useState("name");
    const [sortOrder, setSortOrder] = useState("asc");

    // Dynamic classes and sections from API
    const [availableClasses, setAvailableClasses] = useState([]);
    const [availableSections, setAvailableSections] = useState([]);

    useEffect(() => {
        fetchClasses();
    }, []);

    useEffect(() => {
        if (selectedClass && selectedSection) {
            fetchExams();
            fetchStudents();
        }
    }, [selectedClass, selectedSection]);

    // Fetch co-scholastic exams when exam changes
    useEffect(() => {
        if (selectedExam) {
            fetchCoScholasticExams();
        }
    }, [selectedExam]);

    useEffect(() => {
        if (selectedExam && selectedSubjects.length > 0 && Object.values(selectedAssessments).some(assessments => assessments.length > 0)) {
            fetchExistingMarks();
        }
    }, [selectedExam, selectedSubjects, selectedAssessments]);

    // Filter and sort students
    useEffect(() => {
        let filtered = [...submittedData];

        // Apply search filter
        if (searchTerm) {
            filtered = filtered.filter(student =>
                student.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                student.fatherName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                student.admissionNumber?.toString().includes(searchTerm) ||
                student.rollNo?.toString().includes(searchTerm)
            );
        }

        // Apply sorting
        filtered.sort((a, b) => {
            let aValue, bValue;

            switch (sortBy) {
                case "name":
                    aValue = a.studentName?.toLowerCase() || "";
                    bValue = b.studentName?.toLowerCase() || "";
                    break;
                case "fatherName":
                    aValue = a.fatherName?.toLowerCase() || "";
                    bValue = b.fatherName?.toLowerCase() || "";
                    break;
                case "rollNo":
                    aValue = parseInt(a.rollNo) || 0;
                    bValue = parseInt(b.rollNo) || 0;
                    break;
                case "admissionNumber":
                    aValue = parseInt(a.admissionNumber) || 0;
                    bValue = parseInt(b.admissionNumber) || 0;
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

        setFilteredData(filtered);
    }, [submittedData, searchTerm, sortBy, sortOrder]);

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
        setIsLoader(true);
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
            toast.error("Error fetching exams");
        } finally {
            setIsLoader(false);
        }
    };

    const fetchStudents = async () => {
        try {
            const response = await axios.get(
                `${API_CONFIG.API_URL}/adminRoute/studentparent?class=${selectedClass}&section=${selectedSection}&status=active&session=2026-2027`,
                {
                    withCredentials: true,
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                }
            );
            console.log("Full API Response:", response.data);
            if (response?.data?.success) {
                // Updated to use 'students.data' based on new API response format
                const studentsData = response?.data?.students?.data || [];
                console.log("Students Data:", studentsData);
                console.log("Students Data Length:", studentsData.length);
                // Process students to match expected table format
                const processedStudents = studentsData.map(student => ({
                    studentId: student.studentId || "N/A",
                    studentName: student.studentName || "N/A",
                    fatherName: student.fatherName || student.parentDetails?.parentName || "N/A",
                    rollNo: student.rollNo || "N/A",
                    admissionNumber: student.admissionNumber || "N/A",
                    selected: false // Initialize selected state
                }));
                console.log("Processed Students:", processedStudents);
                console.log("Setting submittedData with:", processedStudents.length, "students");
                setSubmittedData(processedStudents);
            } else {
                console.log("API Response not successful:", response.data);
                toast.error("Failed to fetch students");
            }
        } catch (error) {
            console.error("Error fetching students:", error);
            toast.error("Error fetching students");
        }
    };

    const fetchExistingMarks = async () => {
        try {
            setExistingMarksLoaded(false);
            const response = await axios.get(
                `${API_CONFIG.API_URL}/marks/getMarks?class=${selectedClass}&section=${selectedSection}&examId=${selectedExam.examId}`,
                {
                    withCredentials: true,
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                }
            );

            if (response?.data?.marks && response.data.marks.length > 0) {
                const existingMarks = {};
                response.data.marks.forEach(markRecord => {
                    const studentId = markRecord.studentId;
                    if (!existingMarks[studentId]) {
                        existingMarks[studentId] = {};
                    }

                    markRecord.marks.forEach(subjectMark => {
                        const subjectName = subjectMark.subjectName;
                        if (!existingMarks[studentId][subjectName]) {
                            existingMarks[studentId][subjectName] = {};
                        }

                        subjectMark.assessments.forEach(assessment => {
                            existingMarks[studentId][subjectName][assessment.assessmentName] = assessment.marksObtained;
                        });
                    });
                });

                setStudentMarks(existingMarks);
                setExistingMarksLoaded(true);
                toast.success("Existing marks loaded successfully!");
            } else {
                setExistingMarksLoaded(false);
                // No existing marks found, start fresh
            }
        } catch (error) {
            console.error("Error fetching existing marks:", error);
            setExistingMarksLoaded(false);
            // Don't show error toast as marks might not exist yet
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

    const handleClassChange = (event) => {
        const className = event.target.value;
        setSelectedClass(className);
        setSelectedSection("");
        setSelectedExam(null);
        setSelectedSubjects([]);
        setSelectedAssessments({});
        setSubmittedData([]);
        setStudentMarks({});
    };

    const handleSectionChange = (event) => {
        const section = event.target.value;
        setSelectedSection(section);
        setSelectedExam(null);
        setSelectedSubjects([]);
        setSelectedAssessments({});
        setStudentMarks({});
    };

    const handleExamChange = (event) => {
        const selectedExamId = event.target.value;
        const exam = examData.find((e) => e.examId === selectedExamId);
        setSelectedExam(exam);
        setSelectedSubjects([]);
        setSelectedAssessments({});
        setSubjects(exam?.subjects || []);
        setStudentMarks({});
    };

    const handleSubjectsChange = (event) => {
        const selectedSubjectNames = event.target.value;
        setSelectedSubjects(selectedSubjectNames);

        // Initialize assessments for each selected subject
        const newAssessments = {};
        selectedSubjectNames.forEach(subjectName => {
            const subject = selectedExam.subjects.find((s) => s.name === subjectName);
            if (subject) {
                newAssessments[subjectName] = subject.assessments || [];
            }
        });
        setAssessments(newAssessments);

        // Reset selected assessments
        const newSelectedAssessments = {};
        selectedSubjectNames.forEach(subjectName => {
            newSelectedAssessments[subjectName] = [];
        });
        setSelectedAssessments(newSelectedAssessments);
        setStudentMarks({});
    };

    const handleAssessmentsChange = (subjectName, selectedAssessmentNames) => {
        setSelectedAssessments(prev => ({
            ...prev,
            [subjectName]: selectedAssessmentNames
        }));
    };

    const handleSelectAllAssessments = () => {
        const newSelectedAssessments = {};
        selectedSubjects.forEach(subjectName => {
            const subjectAssessments = assessments[subjectName] || [];
            newSelectedAssessments[subjectName] = subjectAssessments.map(assessment => assessment.name);
        });
        setSelectedAssessments(newSelectedAssessments);
    };

    const handleClearAllAssessments = () => {
        const newSelectedAssessments = {};
        selectedSubjects.forEach(subjectName => {
            newSelectedAssessments[subjectName] = [];
        });
        setSelectedAssessments(newSelectedAssessments);
    };

    const handleSelectAllSubjectAssessments = (subjectName) => {
        const subjectAssessments = assessments[subjectName] || [];
        setSelectedAssessments(prev => ({
            ...prev,
            [subjectName]: subjectAssessments.map(assessment => assessment.name)
        }));
    };

    const handleClearSubjectAssessments = (subjectName) => {
        setSelectedAssessments(prev => ({
            ...prev,
            [subjectName]: []
        }));
    };

    const handleCoScholasticExamChange = (event) => {
        const examId = event.target.value;
        const exam = coScholasticExams.find(e => e.coScholasticExamId === examId);
        setSelectedCoScholasticExam(exam);
        setSelectedCoScholasticAreas([]);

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

    const handleCoScholasticAreasChange = (event) => {
        setSelectedCoScholasticAreas(event.target.value);
    };

    const handleCoScholasticInputChange = (studentId, areaName, grade) => {
        setStudentMarks(prev => ({
            ...prev,
            [studentId]: {
                ...prev[studentId],
                coScholastic: {
                    ...prev[studentId]?.coScholastic,
                    [areaName]: grade
                }
            }
        }));
    };

    const handleInputChange = (studentId, subjectName, assessmentName, value) => {
        setStudentMarks(prev => ({
            ...prev,
            [studentId]: {
                ...prev[studentId],
                [subjectName]: {
                    ...prev[studentId]?.[subjectName],
                    [assessmentName]: value
                }
            }
        }));
    };

    const handleSelectAll = (event) => {
        setSelectAll(event.target.checked);
        const updatedData = submittedData.map(student => ({
            ...student,
            selected: event.target.checked
        }));
        setSubmittedData(updatedData);
    };

    const handleCheckboxChange = (index) => {
        const currentData = filteredData.length > 0 ? filteredData : submittedData;
        const studentToUpdate = currentData[index];
        const updatedData = submittedData.map(student =>
            student.studentId === studentToUpdate.studentId
                ? { ...student, selected: !student.selected }
                : student
        );
        setSubmittedData(updatedData);
        setSelectAll(updatedData.every(student => student.selected));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoader(true);

        const studentsMarks = [];

        for (const student of submittedData) {
            if (!student.selected) continue;

            const studentId = student.studentId;
            const marksData = [];

            // Process each selected subject (scholastic)
            selectedSubjects.forEach(subjectName => {
                const subjectAssessments = selectedAssessments[subjectName] || [];
                const assessmentsData = [];

                subjectAssessments.forEach(assessmentName => {
                    const marksObtained = studentMarks[studentId]?.[subjectName]?.[assessmentName] || "";
                    assessmentsData.push({
                        assessmentName: assessmentName,
                        marksObtained: marksObtained,
                    });
                });

                if (assessmentsData.length > 0) {
                    marksData.push({
                        subjectName: subjectName,
                        assessments: assessmentsData,
                    });
                }
            });

            // Process co-scholastic marks
            const coScholasticData = {};
            selectedCoScholasticAreas.forEach(areaName => {
                const grade = studentMarks[studentId]?.coScholastic?.[areaName] || "";
                if (grade) {
                    coScholasticData[areaName] = grade;
                }
            });

            // Create student marks object
            const studentMarksObject = {
                studentId: student.studentId,
                className: selectedClass,
                section: selectedSection,
            };

            // Add scholastic marks if any
            if (marksData.length > 0) {
                studentMarksObject.marks = marksData;
            }

            // Add co-scholastic marks if any
            if (Object.keys(coScholasticData).length > 0 && selectedCoScholasticExam) {
                studentMarksObject.coScholasticMarks = Object.entries(coScholasticData).map(([areaName, grade]) => ({
                    coScholasticExamId: selectedCoScholasticExam.coScholasticExamId,
                    areaName: areaName,
                    grade: grade
                }));
            }

            // Only add student if they have either scholastic or co-scholastic marks
            if ((marksData.length > 0) || (Object.keys(coScholasticData).length > 0)) {
                studentsMarks.push(studentMarksObject);
            }
        }

        if (studentsMarks.length === 0) {
            toast.warn("No students selected, or no marks entered.");
            setIsLoader(false);
            return;
        }

        const postData = {
            examId: selectedExam.examId,
            studentsMarks: studentsMarks,
        };

        console.log("Submitting payload:", postData); // Debug log

        try {
            // Use update API if marks already exist, otherwise use create API
            const apiEndpoint = existingMarksLoaded
                ? `${API_CONFIG.API_URL}/marks/marksbulkupload`
                : `${API_CONFIG.API_URL}/marks/marksbulkupload`;

            const method = existingMarksLoaded ? 'put' : 'post';

            const response = await axios[method](
                apiEndpoint,
                postData,
                {
                    withCredentials: true,
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            if (response?.data) {
                const action = existingMarksLoaded ? "updated" : "submitted";
                toast.success(`Marks ${action} successfully!`);
                // Refresh existing marks after successful submission
                fetchExistingMarks();
            }
        } catch (error) {
            console.error("Error submitting marks:", error);
            toast.error("Error submitting marks.");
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
                    title="Admin Marks Allocation"
                />
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                    Allocate marks for students across all classes and sections
                </p>
            </motion.div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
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
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {submittedData.filter(s => s.selected).length}
                            </p>
                        </div>
                        <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                            <FiCheckCircle className="w-6 h-6 text-purple-600 dark:text-purple-400" />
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
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Selected Subjects</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{selectedSubjects.length}</p>
                        </div>
                        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                            <FiBookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Assessments</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {Object.values(selectedAssessments).reduce((total, assessments) => total + assessments.length, 0)}
                            </p>
                        </div>
                        <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full">
                            <FiSettings className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Co-Scholastic Areas</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{selectedCoScholasticAreas?.length || 0}</p>
                        </div>
                        <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                            <FiSettings className="w-6 h-6 text-purple-600 dark:text-purple-400" />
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                </div>
            </motion.div>

            {/* Exam Configuration */}
            {selectedClass && selectedSection && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 border border-gray-200 dark:border-gray-700"
                >
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Exam Configuration
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Select Exam <span className="text-red-500">*</span>
                            </label>
                            <FormControl fullWidth size="small">
                                <Select
                                    value={selectedExam?.examId || ""}
                                    onChange={handleExamChange}
                                    displayEmpty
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

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Select Subjects <span className="text-red-500">*</span>
                            </label>
                            <FormControl fullWidth size="small">
                                <Select
                                    multiple
                                    value={selectedSubjects}
                                    onChange={handleSubjectsChange}
                                    displayEmpty
                                    disabled={!selectedExam}
                                    renderValue={(selected) => selected.length === 0 ? "-- Select Subjects --" : selected.join(', ')}
                                    className="bg-white dark:bg-gray-700"
                                >
                                    {subjects?.map((subject) => (
                                        <MenuItem key={subject.name} value={subject.name}>
                                            <Checkbox checked={selectedSubjects.indexOf(subject.name) > -1} size="small" />
                                            <span style={{ marginLeft: 8 }}>📚 {subject.name}</span>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </div>
                    </div>

                    {/* Co-Scholastic Exam Configuration */}
                    {selectedExam && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-gray-200 dark:border-gray-600 pt-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Select Co-Scholastic Exam
                                </label>
                                <FormControl fullWidth size="small">
                                    <Select
                                        value={selectedCoScholasticExam?.coScholasticExamId || ""}
                                        onChange={handleCoScholasticExamChange}
                                        displayEmpty
                                        className="bg-white dark:bg-gray-700 border border-purple-300 dark:border-purple-600"
                                    >
                                        <MenuItem value="">-- Select Co-Scholastic Exam --</MenuItem>
                                        {coScholasticExams?.map((exam) => (
                                            <MenuItem key={exam.coScholasticExamId} value={exam.coScholasticExamId}>
                                                🏆 {exam.name} - Term {exam.term}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Select Co-Scholastic Areas
                                </label>
                                <FormControl fullWidth size="small">
                                    <Select
                                        multiple
                                        value={selectedCoScholasticAreas || []}
                                        onChange={handleCoScholasticAreasChange}
                                        displayEmpty
                                        disabled={!selectedCoScholasticExam}
                                        renderValue={(selected) => selected.length === 0 ? "-- Select Areas --" : selected.join(', ')}
                                        className="bg-white dark:bg-gray-700 border border-purple-300 dark:border-purple-600"
                                    >
                                        {selectedCoScholasticExam?.areas?.map((area) => (
                                            <MenuItem key={area.name} value={area.name}>
                                                <Checkbox
                                                    checked={selectedCoScholasticAreas?.includes(area.name) || false}
                                                    size="small"
                                                />
                                                <span style={{ marginLeft: 8 }}>🎯 {area.name}</span>
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </div>
                        </div>
                    )}
                </motion.div>
            )}

            {/* Debug Info */}
            {/* <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg mb-4">
                <p className="text-sm text-yellow-800">
                    Debug: selectedExam: {selectedExam ? 'YES' : 'NO'},
                    selectedSubject: {selectedSubject ? 'YES' : 'NO'},
                    selectedAssessments: {selectedAssessments.length},
                    submittedData: {submittedData.length}
                </p>
                <p className="text-sm text-yellow-800">
                    selectedExam: {JSON.stringify(selectedExam)}<br/>
                    selectedSubject: {JSON.stringify(selectedSubject)}<br/>
                    selectedAssessments: {JSON.stringify(selectedAssessments)}
                </p>
                <p className="text-sm text-yellow-800">
                    Table condition: {(selectedExam && selectedSubject && selectedAssessments.length > 0) ? 'TRUE - Table should show' : 'FALSE - Table hidden'}
                </p>
            </div> */}

            {/* Assessment Selection for Each Subject */}
            {selectedExam && selectedSubjects.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 border border-gray-200 dark:border-gray-700"
                >
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Assessment Selection
                        </h3>
                        <div className="flex gap-2">
                            <button
                                onClick={handleSelectAllAssessments}
                                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                            >
                                Select All Assessments
                            </button>
                            <button
                                onClick={handleClearAllAssessments}
                                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm"
                            >
                                Clear All
                            </button>
                        </div>
                    </div>
                    <div className="space-y-4">
                        {selectedSubjects.map((subjectName) => (
                            <div key={subjectName} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                                <div className="flex justify-between items-center mb-3">
                                    <h4 className="text-md font-medium text-gray-900 dark:text-white">
                                        📚 {subjectName}
                                    </h4>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleSelectAllSubjectAssessments(subjectName)}
                                            className="px-3 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600 transition-colors"
                                        >
                                            Select All
                                        </button>
                                        <button
                                            onClick={() => handleClearSubjectAssessments(subjectName)}
                                            className="px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600 transition-colors"
                                        >
                                            Clear
                                        </button>
                                    </div>
                                </div>
                                <FormControl fullWidth size="small">
                                    <Select
                                        multiple
                                        value={selectedAssessments[subjectName] || []}
                                        onChange={(event) => handleAssessmentsChange(subjectName, event.target.value)}
                                        renderValue={(selected) => selected.length === 0 ? "-- Select Assessments --" : selected.join(', ')}
                                        className="bg-white dark:bg-gray-700"
                                    >
                                        {assessments[subjectName]?.map((assessment) => (
                                            <MenuItem key={assessment.name} value={assessment.name}>
                                                <Checkbox
                                                    checked={(selectedAssessments[subjectName] || []).indexOf(assessment.name) > -1}
                                                    size="small"
                                                />
                                                <span style={{ marginLeft: 8 }}>📊 {assessment.name}</span>
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </div>
                        ))}
                    </div>
                </motion.div>
            )}

            {/* Marks Entry Table */}
            {selectedExam && selectedSubjects.length > 0 && Object.values(selectedAssessments).some(assessments => assessments.length > 0) && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
                >
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    Enter Marks - Multiple Subjects (Class {selectedClass}-{selectedSection})
                                </h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                    Subjects: {selectedSubjects.join(', ')}
                                </p>
                                {existingMarksLoaded && (
                                    <div className="flex items-center gap-2 mt-2">
                                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                        <span className="text-xs text-green-600 dark:text-green-400">
                                            Existing marks loaded
                                        </span>
                                    </div>
                                )}
                            </div>
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full lg:w-auto">
                                {/* Search and Filter Controls */}
                                <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="Search students..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full sm:w-64 px-4 py-2 pl-10 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        />
                                        <svg className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                        </svg>
                                    </div>

                                    <div className="flex gap-2">
                                        <select
                                            value={sortBy}
                                            onChange={(e) => setSortBy(e.target.value)}
                                            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                                        >
                                            <option value="name">Sort by Name</option>
                                            <option value="fatherName">Sort by Father Name</option>
                                            <option value="rollNo">Sort by Roll No.</option>
                                            <option value="admissionNumber">Sort by Admission No.</option>
                                        </select>

                                        <button
                                            onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
                                            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                                            title={`Sort ${sortOrder === "asc" ? "Descending" : "Ascending"}`}
                                        >
                                            {sortOrder === "asc" ? "↑" : "↓"}
                                        </button>
                                    </div>
                                </div>

                                <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
                                    <input
                                        type="checkbox"
                                        checked={selectAll}
                                        onChange={handleSelectAll}
                                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span>Select All</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <div className="min-w-max">
                            <table className="w-full border-collapse">
                            <thead>
                                {/* Subject Headers */}
                                <tr className="bg-blue-100 dark:bg-blue-900/30 text-blue-900 dark:text-blue-100">
                                    <th rowSpan="2" className="px-4 py-3 text-left font-semibold border border-gray-200 dark:border-gray-600">
                                        Select
                                    </th>
                                    <th rowSpan="2" className="px-4 py-3 text-left font-semibold border border-gray-200 dark:border-gray-600">
                                        Roll No.
                                    </th>
                                    <th rowSpan="2" className="px-4 py-3 text-left font-semibold border border-gray-200 dark:border-gray-600">
                                        Admission No.
                                    </th>
                                    <th rowSpan="2" className="px-4 py-3 text-left font-semibold border border-gray-200 dark:border-gray-600">
                                        Student Name
                                    </th>
                                    <th rowSpan="2" className="px-4 py-3 text-left font-semibold border border-gray-200 dark:border-gray-600">
                                        Father Name
                                    </th>
                                    {selectedSubjects.map(subjectName => {
                                        const subjectAssessments = selectedAssessments[subjectName] || [];
                                        return subjectAssessments.length > 0 ? (
                                            <th
                                                key={subjectName}
                                                colSpan={subjectAssessments.length}
                                                className="px-4 py-3 text-center font-semibold border border-gray-200 dark:border-gray-600 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20"
                                            >
                                                📚 {subjectName}
                                            </th>
                                        ) : null;
                                    })}
                                    {/* Co-Scholastic Area Headers */}
                                    {selectedCoScholasticAreas?.map(areaName => (
                                        <th
                                            key={`co-${areaName}`}
                                            className="px-4 py-3 text-center font-semibold border border-gray-200 dark:border-gray-600 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20"
                                        >
                                            🏆 {areaName}
                                        </th>
                                    ))}
                                </tr>
                                {/* Assessment Headers */}
                                <tr className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                                    {selectedSubjects.map(subjectName => {
                                        const subjectAssessments = selectedAssessments[subjectName] || [];
                                        return subjectAssessments.map(assessmentName => (
                                            <th
                                                key={`${subjectName}-${assessmentName}`}
                                                className="px-2 py-3 text-center font-medium border border-gray-200 dark:border-gray-600 text-xs"
                                            >
                                                📊 {assessmentName}
                                            </th>
                                        ));
                                    })}
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800">
                                {(filteredData.length > 0 ? filteredData : submittedData).map((student, index) => (
                                    <tr
                                        key={student.studentId}
                                        className={`border-b border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150 ${
                                            index % 2 === 0 ? 'bg-gray-50/50 dark:bg-gray-700/50' : ''
                                        }`}
                                    >
                                        <td className="px-4 py-3 border border-gray-200 dark:border-gray-600">
                                            <input
                                                type="checkbox"
                                                checked={student.selected || false}
                                                onChange={() => handleCheckboxChange(index)}
                                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                            />
                                        </td>
                                        <td className="px-4 py-3 text-gray-900 dark:text-white font-medium border border-gray-200 dark:border-gray-600">
                                            {student.rollNo}
                                        </td>
                                        <td className="px-4 py-3 text-gray-900 dark:text-white font-medium border border-gray-200 dark:border-gray-600">
                                            {student.admissionNumber}
                                        </td>
                                        <td className="px-4 py-3 border border-gray-200 dark:border-gray-600">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-8 h-8 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center text-xs font-medium text-gray-600 dark:text-gray-300">
                                                    {student.studentName?.charAt(0)?.toUpperCase() || '?'}
                                                </div>
                                                <span className="font-medium text-gray-900 dark:text-white">{student.studentName}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600">
                                            {student.fatherName}
                                        </td>
                                        {selectedSubjects.map(subjectName => {
                                            const subjectAssessments = selectedAssessments[subjectName] || [];
                                            return subjectAssessments.map(assessmentName => (
                                                <td key={`${student.studentId}-${subjectName}-${assessmentName}`} className="px-2 py-3 text-center border border-gray-200 dark:border-gray-600">
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="100"
                                                        className="w-16 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-center text-sm"
                                                        value={studentMarks[student.studentId]?.[subjectName]?.[assessmentName] || ""}
                                                        onChange={(e) => handleInputChange(student.studentId, subjectName, assessmentName, e.target.value)}
                                                        placeholder="0"
                                                    />
                                                </td>
                                            ));
                                        })}
                                        {/* Co-Scholastic Area Inputs */}
                                        {selectedCoScholasticAreas?.map(areaName => (
                                            <td key={`${student.studentId}-${areaName}`} className="px-2 py-3 text-center border border-gray-200 dark:border-gray-600">
                                                <select
                                                    className="w-20 px-1 py-1 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-center text-sm"
                                                    value={studentMarks[student.studentId]?.coScholastic?.[areaName] || ""}
                                                    onChange={(e) => handleCoScholasticInputChange(student.studentId, areaName, e.target.value)}
                                                >
                                                    <option value="">--</option>
                                                    <option value="A">A</option>
                                                    <option value="B">B</option>
                                                    <option value="C">C</option>
                                                    <option value="D">D</option>
                                                    <option value="E">E</option>
                                                </select>
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        </div>
                    </div>

                    <div className="p-6 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex justify-end">
                            <button
                                onClick={handleSubmit}
                                disabled={submittedData.filter(s => s.selected).length === 0}
                                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 text-white px-8 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg disabled:transform-none disabled:cursor-not-allowed"
                            >
                                Submit Marks ({submittedData.filter(s => s.selected).length} students)
                            </button>
                        </div>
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
                    <svg className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        Select Class and Section
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                        Please select a class and section to start allocating marks to students.
                    </p>
                </motion.div>
            )}

            {/* Configuration Required State */}
            {selectedClass && selectedSection && (!selectedExam || selectedSubjects.length === 0 || !Object.values(selectedAssessments).some(assessments => assessments.length > 0)) && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-8 text-center"
                >
                    <svg className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        Configure Exam Settings
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                        Please select an exam, subject, and assessments to start entering marks.
                    </p>
                </motion.div>
            )}
        </div>
    );
};

export default AdminAllotMarks;
