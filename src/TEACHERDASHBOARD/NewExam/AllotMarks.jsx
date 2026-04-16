import React, { useState, useEffect } from "react";
import { useStateContext } from "../../contexts/ContextProvider";
import {
    FormControl,
    Select,
    MenuItem,
    Checkbox,
    Button,
    InputLabel
} from "@mui/material";
import axios from "axios";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { FiUsers, FiBookOpen, FiCheckCircle, FiSettings } from "react-icons/fi";
import PageHeaderWithBreadcrumb from "../../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../../Dynamic/BreadcrumbList";
import { API_CONFIG } from "../../config/apiConfig";

const AllotMarks = () => {
    const { setIsLoader } = useStateContext();
    const authToken = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user"));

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
    const [modifiedMarks, setModifiedMarks] = useState({});
    const [savingMarks, setSavingMarks] = useState({});

    // Co-scholastic states
    const [coScholasticExams, setCoScholasticExams] = useState([]);
    const [selectedCoScholasticExam, setSelectedCoScholasticExam] = useState(null);
    const [selectedCoScholasticAreas, setSelectedCoScholasticAreas] = useState([]);
    const [isCoScholasticMode, setIsCoScholasticMode] = useState(false);

    // Filter and sort states
    const [searchTerm, setSearchTerm] = useState("");
    const [sortBy, setSortBy] = useState("name");
    const [sortOrder, setSortOrder] = useState("asc");

    // Auto-set class and section for teacher
    useEffect(() => {
        if (user?.classTeacher && user?.section) {
            setSelectedClass(user.classTeacher);
            setSelectedSection(user.section);
        }
    }, [user]);

    useEffect(() => {
        fetchClasses();
        if (selectedClass && selectedSection) {
            fetchExams();
            fetchStudents();
        }
    }, [selectedClass, selectedSection]);

    useEffect(() => {
        if (selectedExam) {
            fetchCoScholasticExams();
        }
    }, [selectedExam]);

    useEffect(() => {
        if (selectedExam && selectedSubjects.length > 0) {
            fetchExistingMarks();
        }
    }, [selectedExam, selectedSubjects]);

    const fetchClasses = async () => {
        try {
            const response = await axios.get(`${API_CONFIG.API_URL}/adminRoute/class`, {
                withCredentials: true,
                headers: { Authorization: `Bearer ${authToken}` }
            });
            if (response?.data?.success && user?.classTeacher) {
                setSelectedClass(user.classTeacher);
            }
        } catch (error) {
            console.error("Error fetching classes:", error);
        }
    };

    const fetchExams = async () => {
        setIsLoader(true);
        try {
            const response = await axios.get(
                `${API_CONFIG.API_URL}/exam/exams?className=${selectedClass}&section=${selectedSection}`,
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
        try {
            const response = await axios.get(
                `${API_CONFIG.API_URL}/adminRoute/studentparent?class=${selectedClass}&section=${selectedSection}&status=active`,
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

                    // Handle co-scholastic marks
                    if (markRecord.coScholasticMarks) {
                        existingMarks[studentId].coScholastic = {};
                        markRecord.coScholasticMarks.forEach(coScholasticMark => {
                            existingMarks[studentId].coScholastic[coScholasticMark.areaName] = coScholasticMark.grade;
                        });
                    }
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
        }
    };

    const handleExamChange = (event) => {
        const selectedExamId = event.target.value;
        const exam = examData.find((e) => e.examId === selectedExamId);
        setSelectedExam(exam);
        setSelectedSubjects([]);
        setSelectedAssessments({});
        setSubjects(exam?.subjects || []);

        if (exam?.subjects) {
            const assessmentsObj = {};
            exam.subjects.forEach(subject => {
                assessmentsObj[subject.name] = subject.assessments || [];
            });
            setAssessments(assessmentsObj);
        }
    };

    const handleSubjectsChange = (event) => {
        const selectedSubjectNames = event.target.value;
        setSelectedSubjects(selectedSubjectNames);

        const newAssessments = {};
        selectedSubjectNames.forEach(subjectName => {
            const subject = selectedExam.subjects.find((s) => s.name === subjectName);
            if (subject) {
                newAssessments[subjectName] = subject.assessments || [];
            }
        });
        setAssessments(newAssessments);
    };

    const handleCoScholasticExamChange = (event) => {
        const examId = event.target.value;
        const exam = coScholasticExams.find(e => e.coScholasticExamId === examId);
        setSelectedCoScholasticExam(exam);
        setSelectedCoScholasticAreas([]);
    };

    const handleCoScholasticAreasChange = (event) => {
        setSelectedCoScholasticAreas(event.target.value);
    };

    // Handle scholastic marks change
    const handleScholasticMarkChange = (studentId, subjectName, assessmentName, value) => {
        setModifiedMarks(prev => ({
            ...prev,
            [studentId]: {
                ...prev[studentId],
                scholastic: {
                    ...prev[studentId]?.scholastic,
                    [subjectName]: {
                        ...prev[studentId]?.scholastic?.[subjectName],
                        [assessmentName]: parseFloat(value) || 0
                    }
                }
            }
        }));
    };

    // Handle co-scholastic marks change
    const handleCoScholasticMarkChange = (studentId, areaName, value) => {
        setModifiedMarks(prev => ({
            ...prev,
            [studentId]: {
                ...prev[studentId],
                coScholastic: {
                    ...prev[studentId]?.coScholastic,
                    [areaName]: value
                }
            }
        }));
    };

    // Save marks for individual student
    const saveStudentMarks = async (studentId) => {
        const studentData = submittedData.find(student => student.studentId === studentId);
        if (!studentData) return;

        const marksPayload = {
            studentId,
            examId: selectedExam.examId,
            className: selectedClass,
            section: selectedSection,
            marks: selectedSubjects.map(subjectName => ({
                subjectName,
                assessments: assessments[subjectName]?.map(assessment => ({
                    assessmentName: assessment.name,
                    marksObtained: modifiedMarks[studentId]?.scholastic?.[subjectName]?.[assessment.name] ||
                                   studentMarks[studentId]?.[subjectName]?.[assessment.name] || 0
                })) || []
            })),
            ...(selectedCoScholasticAreas.length > 0 && selectedCoScholasticExam && {
                coScholasticMarks: selectedCoScholasticAreas.map(area => ({
                    areaName: area,
                    grade: modifiedMarks[studentId]?.coScholastic?.[area] ||
                           studentMarks[studentId]?.coScholastic?.[area] || "--",
                    coScholasticExamId: selectedCoScholasticExam.coScholasticExamId
                }))
            })
        };

        try {
            setSavingMarks(prev => ({ ...prev, [studentId]: true }));

            const response = await axios.post(
                `${API_CONFIG.API_URL}/marks/marks`,
                marksPayload,
                {
                    withCredentials: true,
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${authToken}`
                    },
                }
            );

            if (response?.data?.success) {
                // Update existing marks to reflect saved data
                setStudentMarks(prev => ({
                    ...prev,
                    [studentId]: {
                        ...prev[studentId],
                        ...modifiedMarks[studentId]
                    }
                }));

                // Clear modified marks for this student
                setModifiedMarks(prev => {
                    const newModifiedMarks = { ...prev };
                    delete newModifiedMarks[studentId];
                    return newModifiedMarks;
                });

                toast.success("Marks saved successfully!");
            }
        } catch (error) {
            console.error("Error saving marks:", error);
            toast.error("Failed to save marks");
        } finally {
            setSavingMarks(prev => ({ ...prev, [studentId]: false }));
        }
    };

    // Save marks for multiple selected students
    const saveBulkMarks = async () => {
        const selectedStudents = submittedData.filter(student => student.selected);

        const bulkPayload = {
            examId: selectedExam.examId,
            studentsMarks: selectedStudents.map(student => ({
                studentId: student.studentId,
                className: selectedClass,
                section: selectedSection,
                marks: selectedSubjects.map(subjectName => ({
                    subjectName,
                    assessments: assessments[subjectName]?.map(assessment => ({
                        assessmentName: assessment.name,
                        marksObtained: modifiedMarks[student.studentId]?.scholastic?.[subjectName]?.[assessment.name] ||
                                       studentMarks[student.studentId]?.[subjectName]?.[assessment.name] || 0
                    })) || []
                })),
                ...(selectedCoScholasticAreas.length > 0 && selectedCoScholasticExam && {
                    coScholasticMarks: selectedCoScholasticAreas.map(area => ({
                        areaName: area,
                        grade: modifiedMarks[student.studentId]?.coScholastic?.[area] ||
                               studentMarks[student.studentId]?.coScholastic?.[area] || "--",
                        coScholasticExamId: selectedCoScholasticExam.coScholasticExamId
                    }))
                })
            }))
        };

        try {
            setSavingMarks(prev => ({ ...prev, bulk: true }));

            const response = await axios.post(
                `${API_CONFIG.API_URL}/marks/marksbulkupload`,
                bulkPayload,
                {
                    withCredentials: true,
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${authToken}`
                    },
                }
            );

            if (response?.data?.success) {
                // Update existing marks for all processed students
                const updatedMarks = { ...studentMarks };
                selectedStudents.forEach(student => {
                    updatedMarks[student.studentId] = {
                        ...updatedMarks[student.studentId],
                        ...modifiedMarks[student.studentId]
                    };
                });
                setStudentMarks(updatedMarks);

                // Clear modified marks for processed students
                setModifiedMarks(prev => {
                    const newModifiedMarks = { ...prev };
                    selectedStudents.forEach(student => {
                        delete newModifiedMarks[student.studentId];
                    });
                    return newModifiedMarks;
                });

                // Clear selections
                setSubmittedData(prev => prev.map(student => ({ ...student, selected: false })));

                toast.success(`Marks saved for ${selectedStudents.length} students!`);
            }
        } catch (error) {
            console.error("Error saving bulk marks:", error);
            toast.error("Failed to save bulk marks");
        } finally {
            setSavingMarks(prev => ({ ...prev, bulk: false }));
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <PageHeaderWithBreadcrumb
                    breadcrumbItems={BreadcrumbList.teacherDashboard}
                    title="Teacher Marks Allocation"
                />
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                    Allocate marks for students in Class {selectedClass}-{selectedSection}
                </p>
            </motion.div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <motion.div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Class</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{selectedClass || 'None'}</p>
                </motion.div>
                <motion.div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Students</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{submittedData.length}</p>
                </motion.div>
                <motion.div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Co-Scholastic Areas</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{selectedCoScholasticAreas?.length || 0}</p>
                </motion.div>
            </div>

            {/* Configuration */}
            {selectedClass && selectedSection && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 border border-gray-200 dark:border-gray-700"
                >
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Exam Configuration
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Select Exam
                            </label>
                            <FormControl fullWidth size="small">
                                <Select
                                    value={selectedExam?.examId || ""}
                                    onChange={handleExamChange}
                                    displayEmpty
                                    className="bg-white dark:bg-gray-700"
                                >
                                    <MenuItem value="">Select Exam</MenuItem>
                                    {examData?.map((exam) => (
                                        <MenuItem key={exam.examId} value={exam.examId}>
                                            {exam.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Select Subjects
                            </label>
                            <FormControl fullWidth size="small">
                                <Select
                                    multiple
                                    value={selectedSubjects}
                                    onChange={handleSubjectsChange}
                                    displayEmpty
                                    disabled={!selectedExam}
                                    renderValue={(selected) => selected.length === 0 ? "Select Subjects" : selected.join(', ')}
                                    className="bg-white dark:bg-gray-700"
                                >
                                    {subjects?.map((subject) => (
                                        <MenuItem key={subject.name} value={subject.name}>
                                            <Checkbox checked={selectedSubjects.indexOf(subject.name) > -1} size="small" />
                                            <span>{subject.name}</span>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </div>
                    </div>

                    {/* Co-Scholastic Configuration */}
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
                                        className="bg-white dark:bg-gray-700"
                                    >
                                        <MenuItem value="">Select Co-Scholastic Exam</MenuItem>
                                        {coScholasticExams?.map((exam) => (
                                            <MenuItem key={exam.coScholasticExamId} value={exam.coScholasticExamId}>
                                                {exam.name}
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
                                        renderValue={(selected) => selected.length === 0 ? "Select Areas" : selected.join(', ')}
                                        className="bg-white dark:bg-gray-700"
                                    >
                                        {selectedCoScholasticExam?.areas?.map((area) => (
                                            <MenuItem key={area.name} value={area.name}>
                                                <Checkbox checked={selectedCoScholasticAreas?.includes(area.name) || false} size="small" />
                                                <span>{area.name}</span>
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </div>
                        </div>
                    )}
                </motion.div>
            )}

            {/* Empty State */}
            {(!selectedClass || !selectedSection) && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-8 text-center"
                >
                    <div className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4">
                        📚
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        Class Information Required
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                        Your assigned class and section information will be loaded automatically.
                    </p>
                </motion.div>
            )}

            {/* Configuration Required State */}
            {selectedClass && selectedSection && !selectedExam && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-8 text-center"
                >
                    <div className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4">
                        📝
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        Select Exam and Subjects
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                        Please select an exam, subjects, and assessments to start entering marks.
                    </p>
                </motion.div>
            )}

            {/* Marks Entry Table */}
            {selectedClass && selectedSection && selectedExam && submittedData.length > 0 && selectedSubjects.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700"
                >
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Allocate Marks - {selectedExam.name}
                        </h3>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                    Total Students: {submittedData.length}
                </div>
                    </div>

                    {/* Scholars Columns */}
                    <div className="overflow-x-auto">
                        <table className="w-full table-auto">
                            <thead>
                                <tr className="bg-gray-100 dark:bg-gray-700">
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                        Student Details
                                    </th>
                                    {selectedSubjects.map((subject) => (
                                        <th key={subject} className="px-2 py-3 text-center text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                            {subject}
                                        </th>
                                    ))}
                                    {selectedCoScholasticAreas.map((area) => (
                                        <th key={area} className="px-2 py-3 text-center text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                            {area}
                                        </th>
                                    ))}
                                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {submittedData.map((student, index) => (
                                    <tr key={student.studentId || index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <Checkbox
                                                    checked={student.selected || false}
                                                    onChange={(e) => {
                                                        const updatedData = [...submittedData];
                                                        updatedData[index].selected = e.target.checked;
                                                        setSubmittedData(updatedData);
                                                    }}
                                                    size="small"
                                                />
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                        {student.studentName}
                                                    </div>
                                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                                        Roll: {student.rollNo}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Scholastic Marks Inputs */}
                                        {selectedSubjects.map((subject) => {
                                            const subjectAssessments = assessments[subject] || [];
                                            return (
                                                <td key={subject} className="px-2 py-3">
                                                    <div className="flex flex-col space-y-1">
                                                        {subjectAssessments.map((assessment) => {
                                                            const currentValue = modifiedMarks[student.studentId]?.scholastic?.[subject]?.[assessment.name] ||
                                                                               studentMarks[student.studentId]?.[subject]?.[assessment.name] || "";
                                                            const hasChanges = modifiedMarks[student.studentId]?.scholastic?.[subject]?.[assessment.name] !== undefined;

                                                            return (
                                                                <div key={`${student.studentId}-${subject}-${assessment.name}`}
                                                                     className={`flex items-center gap-1 border rounded px-1 py-1 bg-white dark:bg-gray-700 ${hasChanges ? 'ring-1 ring-blue-500' : ''}`}>
                                                                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400 min-w-0 flex-shrink-0">
                                                                        {assessment.name}
                                                                    </span>
                                                                    <input
                                                                        type="number"
                                                                        value={currentValue}
                                                                        placeholder="0"
                                                                        className="text-xs border-l border-gray-300 dark:border-gray-600 pl-1 w-16 text-center bg-transparent focus:outline-none focus:bg-gray-50 dark:focus:bg-gray-600"
                                                                        max={assessment.totalMarks || assessment.maxMarks}
                                                                        min="0"
                                                                        onChange={(e) => handleScholasticMarkChange(student.studentId, subject, assessment.name, e.target.value)}
                                                                    />
                                                                    <span className="text-xs text-gray-500 dark:text-gray-400 border-l border-gray-300 dark:border-gray-600 pl-1 min-w-0">
                                                                        /{assessment.totalMarks || assessment.maxMarks}
                                                                    </span>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </td>
                                            );
                                        })}

                                        {/* Co-Scholastic Marks Inputs */}
                                        {selectedCoScholasticAreas.map((area) => {
                                            const currentGrade = modifiedMarks[student.studentId]?.coScholastic?.[area] ||
                                                               studentMarks[student.studentId]?.coScholastic?.[area] || "";
                                            const hasChanges = modifiedMarks[student.studentId]?.coScholastic?.[area] !== undefined;

                                            return (
                                                <td key={area} className="px-2 py-3">
                                                    <div className="flex items-center justify-center">
                                                        <div className={`flex items-center gap-1 border rounded px-2 py-1 bg-green-50 dark:bg-green-900 ${hasChanges ? 'ring-1 ring-green-500' : ''}`}>
                                                            <span className="text-xs font-medium text-gray-600 dark:text-gray-400 min-w-0 flex-shrink-0">
                                                                {area}:
                                                            </span>
                                                            <select
                                                                value={currentGrade}
                                                                onChange={(e) => handleCoScholasticMarkChange(student.studentId, area, e.target.value)}
                                                                className="text-xs border-l border-gray-300 dark:border-gray-600 pl-1 bg-transparent focus:outline-none focus:bg-green-100 dark:focus:bg-green-800"
                                                            >
                                                                <option value="">--</option>
                                                                <option value="A">A</option>
                                                                <option value="B">B</option>
                                                                <option value="C">C</option>
                                                                <option value="D">D</option>
                                                                <option value="E">E</option>
                                                            </select>
                                                        </div>
                                                    </div>
                                                </td>
                                            );
                                        })}

                                        <td className="px-4 py-3 text-center">
                                            <div className="flex space-x-2 justify-center">
                                                <Button
                                                    variant="outlined"
                                                    size="small"
                                                    className="text-xs"
                                                    disabled={savingMarks[student.studentId] || !Object.keys(modifiedMarks[student.studentId] || {}).length}
                                                    onClick={() => saveStudentMarks(student.studentId)}
                                                >
                                                    {savingMarks[student.studentId] ? "Saving..." : "Save"}
                                                </Button>
                                                <Button
                                                    variant="outlined"
                                                    size="small"
                                                    color="secondary"
                                                    className="text-xs"
                                                    onClick={() => {
                                                        // Clear modified marks for this student
                                                        setModifiedMarks(prev => {
                                                            const newModifiedMarks = { ...prev };
                                                            delete newModifiedMarks[student.studentId];
                                                            return newModifiedMarks;
                                                        });
                                                    }}
                                                >
                                                    Clear
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Bulk Actions */}
                    {submittedData.some(student => student.selected) && (
                        <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-600">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                    {submittedData.filter(s => s.selected).length} students selected
                                </span>
                                <div className="space-x-4">
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        disabled={savingMarks.bulk || !submittedData.some(student => student.selected)}
                                        onClick={saveBulkMarks}
                                    >
                                        {savingMarks.bulk ? "Saving..." : "Save Selected Marks"}
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        color="secondary"
                                        onClick={() => {
                                            const updatedData = submittedData.map(student => ({
                                                ...student,
                                                selected: false
                                            }));
                                            setSubmittedData(updatedData);
                                        }}
                                    >
                                        Clear Selection
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}
                </motion.div>
            )}

            {/* No Students Found */}
            {selectedClass && selectedSection && selectedExam && submittedData.length === 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-8 text-center"
                >
                    <div className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4">
                        👥
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        No Students Found
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                        There are no active students in Class {selectedClass}-{selectedSection}.
                    </p>
                </motion.div>
            )}
        </div>
    );
};

export default AllotMarks;
