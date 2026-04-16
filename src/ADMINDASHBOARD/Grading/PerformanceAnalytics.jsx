import React, { useState, useEffect } from "react";
import { useStateContext } from "../../contexts/ContextProvider";
import axios from "axios";
import { motion } from "framer-motion";
import { FiTrendingUp, FiTrendingDown, FiBarChart, FiPieChart, FiUsers, FiBookOpen } from "react-icons/fi";
import PageHeaderWithBreadcrumb from "../../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../../Dynamic/BreadcrumbList";
import { API_CONFIG } from "../../config/apiConfig";
import { FormControl, Select, MenuItem } from "@mui/material";
import ReactApexChart from "react-apexcharts";

const PerformanceAnalytics = () => {
    const { setIsLoader } = useStateContext();
    const authToken = localStorage.getItem("token");

    const [selectedClass, setSelectedClass] = useState("");
    const [selectedSection, setSelectedSection] = useState("");
    const [selectedExam, setSelectedExam] = useState("");
    const [analyticsData, setAnalyticsData] = useState(null);
    const [examData, setExamData] = useState([]);
    const [studentsData, setStudentsData] = useState([]);
    const [marksData, setMarksData] = useState([]);
    const [chartType, setChartType] = useState("bar");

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
        }
    }, [selectedClass, selectedSection, selectedExam]);

    useEffect(() => {
        if (marksData.length > 0) {
            generateAnalytics();
        }
    }, [marksData]);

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
            setIsLoader(true);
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
        } finally {
            setIsLoader(false);
        }
    };

    const generateAnalytics = () => {
        if (marksData.length === 0) return;

        // Calculate subject-wise performance
        const subjectPerformance = {};
        const studentPerformance = {};
        const gradeDistribution = { "A+": 0, "A": 0, "B+": 0, "B": 0, "C+": 0, "C": 0, "D": 0, "E": 0 };

        marksData.forEach(mark => {
            mark.marks.forEach(subject => {
                if (!subjectPerformance[subject.subjectName]) {
                    subjectPerformance[subject.subjectName] = {
                        totalMarks: 0,
                        totalStudents: 0,
                        maxMarks: 0,
                        minMarks: 100,
                        marks: []
                    };
                }

                subject.assessments.forEach(assessment => {
                    const marks = parseFloat(assessment.marksObtained) || 0;
                    subjectPerformance[subject.subjectName].totalMarks += marks;
                    subjectPerformance[subject.subjectName].totalStudents += 1;
                    subjectPerformance[subject.subjectName].maxMarks = Math.max(
                        subjectPerformance[subject.subjectName].maxMarks, 
                        marks
                    );
                    subjectPerformance[subject.subjectName].minMarks = Math.min(
                        subjectPerformance[subject.subjectName].minMarks, 
                        marks
                    );
                    subjectPerformance[subject.subjectName].marks.push(marks);

                    // Calculate grade
                    let grade = "E";
                    if (marks >= 91) grade = "A+";
                    else if (marks >= 81) grade = "A";
                    else if (marks >= 71) grade = "B+";
                    else if (marks >= 61) grade = "B";
                    else if (marks >= 51) grade = "C+";
                    else if (marks >= 41) grade = "C";
                    else if (marks >= 33) grade = "D";

                    gradeDistribution[grade]++;

                    // Student performance
                    if (!studentPerformance[mark.studentId]) {
                        studentPerformance[mark.studentId] = {
                            totalMarks: 0,
                            totalSubjects: 0,
                            grades: []
                        };
                    }
                    studentPerformance[mark.studentId].totalMarks += marks;
                    studentPerformance[mark.studentId].totalSubjects += 1;
                    studentPerformance[mark.studentId].grades.push(grade);
                });
            });
        });

        // Calculate averages
        Object.keys(subjectPerformance).forEach(subject => {
            const data = subjectPerformance[subject];
            data.average = data.totalMarks / data.totalStudents;
            data.marks.sort((a, b) => a - b);
            const mid = Math.floor(data.marks.length / 2);
            data.median = data.marks.length % 2 === 0 
                ? (data.marks[mid - 1] + data.marks[mid]) / 2 
                : data.marks[mid];
        });

        // Calculate class average
        const classTotal = Object.values(studentPerformance).reduce((sum, student) => 
            sum + (student.totalMarks / student.totalSubjects), 0
        );
        const classAverage = classTotal / Object.keys(studentPerformance).length;

        // Top and bottom performers
        const studentAverages = Object.entries(studentPerformance).map(([studentId, data]) => ({
            studentId,
            average: data.totalMarks / data.totalSubjects,
            studentName: studentsData.find(s => s.studentId === studentId)?.studentName || 'Unknown'
        }));

        studentAverages.sort((a, b) => b.average - a.average);
        const topPerformers = studentAverages.slice(0, 5);
        const bottomPerformers = studentAverages.slice(-5).reverse();

        setAnalyticsData({
            subjectPerformance,
            studentPerformance,
            gradeDistribution,
            classAverage,
            topPerformers,
            bottomPerformers,
            totalStudents: studentsData.length,
            studentsWithMarks: Object.keys(studentPerformance).length
        });
    };

    const getSubjectChartData = () => {
        if (!analyticsData) return { series: [], options: {} };

        const subjects = Object.keys(analyticsData.subjectPerformance);
        const averages = subjects.map(subject => 
            analyticsData.subjectPerformance[subject].average.toFixed(2)
        );

        return {
            series: [{
                name: 'Average Marks',
                data: averages
            }],
            options: {
                chart: {
                    type: chartType,
                    toolbar: { show: true }
                },
                plotOptions: {
                    bar: {
                        borderRadius: 4,
                        horizontal: false,
                    }
                },
                dataLabels: {
                    enabled: false
                },
                xaxis: {
                    categories: subjects,
                    labels: {
                        rotate: -45
                    }
                },
                yaxis: {
                    title: {
                        text: 'Average Marks'
                    },
                    max: 100
                },
                colors: ['#3B82F6'],
                title: {
                    text: 'Subject-wise Performance',
                    align: 'center'
                }
            }
        };
    };

    const getGradeDistributionData = () => {
        if (!analyticsData) return { series: [], options: {} };

        const grades = Object.keys(analyticsData.gradeDistribution);
        const counts = Object.values(analyticsData.gradeDistribution);

        return {
            series: counts,
            options: {
                chart: {
                    type: 'pie'
                },
                labels: grades,
                colors: ['#10B981', '#059669', '#34D399', '#6EE7B7', '#FCD34D', '#F59E0B', '#EF4444', '#DC2626'],
                title: {
                    text: 'Grade Distribution',
                    align: 'center'
                },
                legend: {
                    position: 'bottom'
                }
            }
        };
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
                    title="Performance Analytics"
                />
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                    Comprehensive performance analysis and insights for student academic progress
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
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Class Average</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {analyticsData ? `${analyticsData.classAverage.toFixed(1)}%` : 'N/A'}
                            </p>
                        </div>
                        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                            <FiTrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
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
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {analyticsData ? analyticsData.totalStudents : 0}
                            </p>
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
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Subjects Analyzed</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {analyticsData ? Object.keys(analyticsData.subjectPerformance).length : 0}
                            </p>
                        </div>
                        <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                            <FiBookOpen className="w-6 h-6 text-purple-600 dark:text-purple-400" />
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
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Students with Data</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {analyticsData ? analyticsData.studentsWithMarks : 0}
                            </p>
                        </div>
                        <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full">
                            <FiBarChart className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Filters */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 border border-gray-200 dark:border-gray-700"
            >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Analytics Configuration
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Chart Type
                        </label>
                        <FormControl fullWidth size="small">
                            <Select
                                value={chartType}
                                onChange={(e) => setChartType(e.target.value)}
                                className="bg-white dark:bg-gray-700"
                            >
                                <MenuItem value="bar">📊 Bar Chart</MenuItem>
                                <MenuItem value="line">📈 Line Chart</MenuItem>
                                <MenuItem value="area">📉 Area Chart</MenuItem>
                            </Select>
                        </FormControl>
                    </div>
                </div>
            </motion.div>

            {/* Charts Section */}
            {analyticsData && (
                <>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                        {/* Subject Performance Chart */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 }}
                            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
                        >
                            <ReactApexChart
                                options={getSubjectChartData().options}
                                series={getSubjectChartData().series}
                                type={chartType}
                                height={350}
                            />
                        </motion.div>

                        {/* Grade Distribution Chart */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.7 }}
                            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
                        >
                            <ReactApexChart
                                options={getGradeDistributionData().options}
                                series={getGradeDistributionData().series}
                                type="pie"
                                height={350}
                            />
                        </motion.div>
                    </div>

                    {/* Performance Tables */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                        {/* Top Performers */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.8 }}
                            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
                        >
                            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                    <FiTrendingUp className="text-green-500" />
                                    Top Performers
                                </h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse">
                                    <thead>
                                        <tr className="bg-gray-100 dark:bg-gray-700">
                                            <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600">Rank</th>
                                            <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600">Student</th>
                                            <th className="px-4 py-3 text-center font-semibold border-b border-gray-200 dark:border-gray-600">Average</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {analyticsData.topPerformers.map((student, index) => (
                                            <tr key={student.studentId} className="border-b border-gray-200 dark:border-gray-600">
                                                <td className="px-4 py-3 font-medium">#{index + 1}</td>
                                                <td className="px-4 py-3">{student.studentName}</td>
                                                <td className="px-4 py-3 text-center">
                                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200">
                                                        {student.average.toFixed(1)}%
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </motion.div>

                        {/* Bottom Performers */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.9 }}
                            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
                        >
                            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                    <FiTrendingDown className="text-red-500" />
                                    Students Needing Support
                                </h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse">
                                    <thead>
                                        <tr className="bg-gray-100 dark:bg-gray-700">
                                            <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600">Student</th>
                                            <th className="px-4 py-3 text-center font-semibold border-b border-gray-200 dark:border-gray-600">Average</th>
                                            <th className="px-4 py-3 text-center font-semibold border-b border-gray-200 dark:border-gray-600">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {analyticsData.bottomPerformers.map((student) => (
                                            <tr key={student.studentId} className="border-b border-gray-200 dark:border-gray-600">
                                                <td className="px-4 py-3">{student.studentName}</td>
                                                <td className="px-4 py-3 text-center">
                                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200">
                                                        {student.average.toFixed(1)}%
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200">
                                                        Needs Support
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </motion.div>
                    </div>

                    {/* Subject-wise Detailed Analysis */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.0 }}
                        className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
                    >
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Subject-wise Detailed Analysis
                            </h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="bg-gray-100 dark:bg-gray-700">
                                        <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600">Subject</th>
                                        <th className="px-4 py-3 text-center font-semibold border-b border-gray-200 dark:border-gray-600">Average</th>
                                        <th className="px-4 py-3 text-center font-semibold border-b border-gray-200 dark:border-gray-600">Median</th>
                                        <th className="px-4 py-3 text-center font-semibold border-b border-gray-200 dark:border-gray-600">Highest</th>
                                        <th className="px-4 py-3 text-center font-semibold border-b border-gray-200 dark:border-gray-600">Lowest</th>
                                        <th className="px-4 py-3 text-center font-semibold border-b border-gray-200 dark:border-gray-600">Students</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {Object.entries(analyticsData.subjectPerformance).map(([subject, data]) => (
                                        <tr key={subject} className="border-b border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700">
                                            <td className="px-4 py-3 font-medium">{subject}</td>
                                            <td className="px-4 py-3 text-center">{data.average.toFixed(1)}%</td>
                                            <td className="px-4 py-3 text-center">{data.median.toFixed(1)}%</td>
                                            <td className="px-4 py-3 text-center">
                                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200">
                                                    {data.maxMarks}%
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200">
                                                    {data.minMarks}%
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-center">{data.totalStudents}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                </>
            )}

            {/* Empty State */}
            {!analyticsData && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-8 text-center"
                >
                    <svg className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        No Analytics Data
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                        Please select a class, section, and exam to generate performance analytics.
                    </p>
                </motion.div>
            )}
        </div>
    );
};

export default PerformanceAnalytics;
