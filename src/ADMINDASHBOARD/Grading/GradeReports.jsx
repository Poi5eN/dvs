import React, { useState, useEffect } from "react";
import { useStateContext } from "../../contexts/ContextProvider";
import axios from "axios";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { FiDownload, FiEye, FiFilter, FiFileText, FiUsers, FiBookOpen } from "react-icons/fi";
import PageHeaderWithBreadcrumb from "../../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../../Dynamic/BreadcrumbList";
import { API_CONFIG } from "../../config/apiConfig";
import { FormControl, Select, MenuItem } from "@mui/material";
import jsPDF from "jspdf";
import "jspdf-autotable";

const GradeReports = () => {
    const { setIsLoader } = useStateContext();
    const authToken = localStorage.getItem("token");

    const [selectedClass, setSelectedClass] = useState("");
    const [selectedSection, setSelectedSection] = useState("");
    const [selectedExam, setSelectedExam] = useState("");
    const [selectedStudent, setSelectedStudent] = useState("");
    const [reportType, setReportType] = useState("class");
    const [examData, setExamData] = useState([]);
    const [studentsData, setStudentsData] = useState([]);
    const [marksData, setMarksData] = useState([]);
    const [coScholasticData, setCoScholasticData] = useState([]);
    const [reportData, setReportData] = useState(null);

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

    useEffect(() => {
        if (selectedClass && selectedSection && selectedExam) {
            fetchMarksData();
            fetchCoScholasticData();
        }
    }, [selectedClass, selectedSection, selectedExam]);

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
                setStudentsData(response.data.students.data);
            }
        } catch (error) {
            console.error("Error fetching students:", error);
        }
    };

    const fetchMarksData = async () => {
        try {
            const response = await axios.get(
                `${API_CONFIG.API_URL}/marks/getMarks?class=${selectedClass}&section=${selectedSection}&examId=${selectedExam}`,
                {
                    withCredentials: true,
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                }
            );
            
            if (response?.data?.success) {
                setMarksData(response.data.marks);
            }
        } catch (error) {
            console.error("Error fetching marks:", error);
        }
    };

    const fetchCoScholasticData = async () => {
        try {
            const response = await axios.get(
                `${API_CONFIG.API_URL}/marks/coScholasticMarks?class=${selectedClass}&section=${selectedSection}&examId=${selectedExam}`,
                {
                    withCredentials: true,
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                }
            );
            
            if (response?.data?.success) {
                setCoScholasticData(response.data.marks);
            }
        } catch (error) {
            console.error("Error fetching co-scholastic data:", error);
        }
    };

    const generateReport = () => {
        if (!selectedClass || !selectedSection || !selectedExam) {
            toast.error("Please select class, section, and exam");
            return;
        }

        if (reportType === "individual" && !selectedStudent) {
            toast.error("Please select a student for individual report");
            return;
        }

        setIsLoader(true);

        try {
            const report = {
                class: selectedClass,
                section: selectedSection,
                exam: examData.find(e => e.examId === selectedExam),
                students: reportType === "individual" 
                    ? studentsData.filter(s => s.studentId === selectedStudent)
                    : studentsData,
                marks: marksData,
                coScholastic: coScholasticData,
                type: reportType
            };

            setReportData(report);
            toast.success("Report generated successfully!");
        } catch (error) {
            console.error("Error generating report:", error);
            toast.error("Error generating report");
        } finally {
            setIsLoader(false);
        }
    };

    const downloadPDF = () => {
        if (!reportData) {
            toast.error("Please generate a report first");
            return;
        }

        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.width;
        
        // Header
        doc.setFontSize(20);
        doc.setTextColor(40);
        doc.text("Grade Report", pageWidth / 2, 20, { align: "center" });
        
        doc.setFontSize(12);
        doc.text(`Class: ${reportData.class}-${reportData.section}`, 20, 35);
        doc.text(`Exam: ${reportData.exam?.name || 'N/A'}`, 20, 45);
        doc.text(`Report Type: ${reportData.type}`, 20, 55);
        doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 65);

        let yPosition = 80;

        if (reportData.type === "individual" && reportData.students.length > 0) {
            const student = reportData.students[0];
            doc.setFontSize(14);
            doc.text(`Student: ${student.studentName}`, 20, yPosition);
            doc.text(`Admission No: ${student.admissionNumber}`, 20, yPosition + 10);
            yPosition += 30;

            // Scholastic Marks
            const studentMarks = reportData.marks.filter(m => m.studentId === student.studentId);
            if (studentMarks.length > 0) {
                doc.setFontSize(12);
                doc.text("Scholastic Performance:", 20, yPosition);
                yPosition += 10;

                const scholasticData = [];
                studentMarks.forEach(mark => {
                    mark.marks.forEach(subject => {
                        subject.assessments.forEach(assessment => {
                            scholasticData.push([
                                subject.subjectName,
                                assessment.assessmentName,
                                assessment.marksObtained
                            ]);
                        });
                    });
                });

                doc.autoTable({
                    head: [['Subject', 'Assessment', 'Marks']],
                    body: scholasticData,
                    startY: yPosition,
                    theme: 'striped'
                });

                yPosition = doc.lastAutoTable.finalY + 20;
            }

            // Co-Scholastic Grades
            const studentCoScholastic = reportData.coScholastic.filter(c => c.studentId === student.studentId);
            if (studentCoScholastic.length > 0) {
                doc.text("Co-Scholastic Performance:", 20, yPosition);
                yPosition += 10;

                const coScholasticData = [];
                studentCoScholastic.forEach(record => {
                    Object.entries(record.coScholasticGrades || {}).forEach(([activity, grade]) => {
                        if (grade) {
                            coScholasticData.push([activity, grade]);
                        }
                    });
                });

                if (coScholasticData.length > 0) {
                    doc.autoTable({
                        head: [['Activity', 'Grade']],
                        body: coScholasticData,
                        startY: yPosition,
                        theme: 'striped'
                    });
                }
            }
        } else {
            // Class Report
            doc.setFontSize(14);
            doc.text("Class Performance Summary", 20, yPosition);
            yPosition += 20;

            const summaryData = [
                ['Total Students', reportData.students.length.toString()],
                ['Students with Marks', new Set(reportData.marks.map(m => m.studentId)).size.toString()],
                ['Subjects Covered', new Set(reportData.marks.flatMap(m => m.marks.map(s => s.subjectName))).size.toString()],
                ['Co-Scholastic Records', reportData.coScholastic.length.toString()]
            ];

            doc.autoTable({
                head: [['Metric', 'Count']],
                body: summaryData,
                startY: yPosition,
                theme: 'striped'
            });
        }

        const fileName = reportData.type === "individual" 
            ? `${reportData.students[0]?.studentName}_Grade_Report.pdf`
            : `Class_${reportData.class}_${reportData.section}_Grade_Report.pdf`;

        doc.save(fileName);
        toast.success("PDF downloaded successfully!");
    };

    const exportToCSV = () => {
        if (!reportData) {
            toast.error("Please generate a report first");
            return;
        }

        const csvData = [];
        const headers = ["Student ID", "Student Name", "Subject", "Assessment", "Marks", "Co-Scholastic Activity", "Co-Scholastic Grade"];
        csvData.push(headers);

        reportData.students.forEach(student => {
            const studentMarks = reportData.marks.filter(m => m.studentId === student.studentId);
            const studentCoScholastic = reportData.coScholastic.filter(c => c.studentId === student.studentId);

            // Add scholastic marks
            studentMarks.forEach(mark => {
                mark.marks.forEach(subject => {
                    subject.assessments.forEach(assessment => {
                        csvData.push([
                            student.studentId,
                            student.studentName,
                            subject.subjectName,
                            assessment.assessmentName,
                            assessment.marksObtained,
                            "",
                            ""
                        ]);
                    });
                });
            });

            // Add co-scholastic grades
            studentCoScholastic.forEach(record => {
                Object.entries(record.coScholasticGrades || {}).forEach(([activity, grade]) => {
                    if (grade) {
                        csvData.push([
                            student.studentId,
                            student.studentName,
                            "",
                            "",
                            "",
                            activity,
                            grade
                        ]);
                    }
                });
            });
        });

        const csvContent = csvData
            .map(row => row.map(field => `"${field}"`).join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `Grade_Report_${reportData.class}_${reportData.section}.csv`);
        link.style.visibility = "hidden";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast.success("CSV exported successfully!");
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
                    title="Grade Reports"
                />
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                    Generate comprehensive grade reports for students and classes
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
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{studentsData.length}</p>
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
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Report Type</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white capitalize">{reportType}</p>
                        </div>
                        <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                            <FiFileText className="w-6 h-6 text-purple-600 dark:text-purple-400" />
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
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Available Exams</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{examData.length}</p>
                        </div>
                        <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full">
                            <FiEye className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Report Configuration */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 border border-gray-200 dark:border-gray-700"
            >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Report Configuration
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Report Type <span className="text-red-500">*</span>
                        </label>
                        <FormControl fullWidth size="small">
                            <Select
                                value={reportType}
                                onChange={(e) => setReportType(e.target.value)}
                                className="bg-white dark:bg-gray-700"
                            >
                                <MenuItem value="class">📊 Class Report</MenuItem>
                                <MenuItem value="individual">👤 Individual Report</MenuItem>
                            </Select>
                        </FormControl>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Select Class <span className="text-red-500">*</span>
                        </label>
                        <FormControl fullWidth size="small">
                            <Select
                                value={selectedClass}
                                onChange={(e) => setSelectedClass(e.target.value)}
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
                                onChange={(e) => setSelectedSection(e.target.value)}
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Select Exam <span className="text-red-500">*</span>
                        </label>
                        <FormControl fullWidth size="small">
                            <Select
                                value={selectedExam}
                                onChange={(e) => setSelectedExam(e.target.value)}
                                displayEmpty
                                disabled={!selectedClass || !selectedSection}
                                className="bg-white dark:bg-gray-700"
                            >
                                <MenuItem value="">-- Select an Exam --</MenuItem>
                                {examData.map((exam) => (
                                    <MenuItem key={exam.examId} value={exam.examId}>
                                        📝 {exam.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </div>

                    {reportType === "individual" && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Select Student <span className="text-red-500">*</span>
                            </label>
                            <FormControl fullWidth size="small">
                                <Select
                                    value={selectedStudent}
                                    onChange={(e) => setSelectedStudent(e.target.value)}
                                    displayEmpty
                                    disabled={!selectedClass || !selectedSection}
                                    className="bg-white dark:bg-gray-700"
                                >
                                    <MenuItem value="">-- Select a Student --</MenuItem>
                                    {studentsData.map((student) => (
                                        <MenuItem key={student.studentId} value={student.studentId}>
                                            👤 {student.studentName} ({student.admissionNumber})
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap gap-4 mt-6">
                    <button
                        onClick={generateReport}
                        disabled={!selectedClass || !selectedSection || !selectedExam || (reportType === "individual" && !selectedStudent)}
                        className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg disabled:transform-none disabled:cursor-not-allowed"
                    >
                        <FiFileText className="w-4 h-4" />
                        Generate Report
                    </button>

                    {reportData && (
                        <>
                            <button
                                onClick={downloadPDF}
                                className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg"
                            >
                                <FiDownload className="w-4 h-4" />
                                Download PDF
                            </button>

                            <button
                                onClick={exportToCSV}
                                className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg"
                            >
                                <FiDownload className="w-4 h-4" />
                                Export CSV
                            </button>
                        </>
                    )}
                </div>
            </motion.div>

            {/* Report Preview */}
            {reportData && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
                >
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Report Preview - {reportData.type === "individual" ? "Individual" : "Class"} Report
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            Class {reportData.class}-{reportData.section} | Exam: {reportData.exam?.name}
                        </p>
                    </div>

                    <div className="p-6">
                        {reportData.type === "individual" && reportData.students.length > 0 ? (
                            <div>
                                <div className="mb-6">
                                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                        Student Information
                                    </h4>
                                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                                        <p><strong>Name:</strong> {reportData.students[0].studentName}</p>
                                        <p><strong>Admission Number:</strong> {reportData.students[0].admissionNumber}</p>
                                        <p><strong>Class:</strong> {reportData.class}-{reportData.section}</p>
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                        Scholastic Performance
                                    </h4>
                                    <div className="overflow-x-auto">
                                        <table className="w-full border-collapse border border-gray-300 dark:border-gray-600">
                                            <thead>
                                                <tr className="bg-gray-100 dark:bg-gray-700">
                                                    <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left">Subject</th>
                                                    <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left">Assessment</th>
                                                    <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-center">Marks</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {reportData.marks
                                                    .filter(m => m.studentId === reportData.students[0].studentId)
                                                    .flatMap(mark =>
                                                        mark.marks.flatMap(subject =>
                                                            subject.assessments.map(assessment => (
                                                                <tr key={`${subject.subjectName}-${assessment.assessmentName}`}>
                                                                    <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">{subject.subjectName}</td>
                                                                    <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">{assessment.assessmentName}</td>
                                                                    <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-center">{assessment.marksObtained}</td>
                                                                </tr>
                                                            ))
                                                        )
                                                    )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                        Co-Scholastic Performance
                                    </h4>
                                    <div className="overflow-x-auto">
                                        <table className="w-full border-collapse border border-gray-300 dark:border-gray-600">
                                            <thead>
                                                <tr className="bg-gray-100 dark:bg-gray-700">
                                                    <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left">Activity</th>
                                                    <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-center">Grade</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {reportData.coScholastic
                                                    .filter(c => c.studentId === reportData.students[0].studentId)
                                                    .flatMap(record =>
                                                        Object.entries(record.coScholasticGrades || {})
                                                            .filter(([activity, grade]) => grade)
                                                            .map(([activity, grade]) => (
                                                                <tr key={activity}>
                                                                    <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">{activity}</td>
                                                                    <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-center">{grade}</td>
                                                                </tr>
                                                            ))
                                                    )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div>
                                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                    Class Performance Summary
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                                        <h5 className="font-semibold text-blue-800 dark:text-blue-200">Total Students</h5>
                                        <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">{reportData.students.length}</p>
                                    </div>
                                    <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                                        <h5 className="font-semibold text-green-800 dark:text-green-200">Students with Marks</h5>
                                        <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                                            {new Set(reportData.marks.map(m => m.studentId)).size}
                                        </p>
                                    </div>
                                    <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                                        <h5 className="font-semibold text-purple-800 dark:text-purple-200">Subjects Covered</h5>
                                        <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">
                                            {new Set(reportData.marks.flatMap(m => m.marks.map(s => s.subjectName))).size}
                                        </p>
                                    </div>
                                    <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4">
                                        <h5 className="font-semibold text-orange-800 dark:text-orange-200">Co-Scholastic Records</h5>
                                        <p className="text-2xl font-bold text-orange-900 dark:text-orange-100">{reportData.coScholastic.length}</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>
            )}

            {/* Empty State */}
            {!reportData && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-8 text-center"
                >
                    <svg className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        No Report Generated
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                        Configure the report settings above and click "Generate Report" to create a comprehensive grade report.
                    </p>
                </motion.div>
            )}
        </div>
    );
};

export default GradeReports;
