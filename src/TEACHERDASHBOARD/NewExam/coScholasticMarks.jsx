import React, { useState, useEffect } from "react";
import { useStateContext } from "../../contexts/ContextProvider";
import axios from "axios";
import { toast } from "react-toastify";

import { getAllStudents } from "../../Network/TeacherApi";
import PageHeaderWithBreadcrumb from "../../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../../Dynamic/BreadcrumbList";

const CoScholasticMarks = () => {
    const session = JSON.parse(localStorage.getItem("session"))
    const { setIsLoader } = useStateContext();
    const authToken = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user"));

    const [submittedData, setSubmittedData] = useState([]);
    const [selectedCoScholasticExam, setSelectedCoScholasticExam] = useState(null);
    const [coScholasticExams, setCoScholasticExams] = useState([]);
    const [selectedStudents, setSelectedStudents] = useState([]); // Track selected students

    useEffect(() => {
        const fetchCoScholasticExams = async () => {
            if (!user?.classTeacher || !user?.section) {
                console.warn("User classTeacher or section not found.");
                return;
            }

            try {
                const response = await axios.get(
                    `https://api.digitalvidyasaarthi.in/api/v1/adminRoute/coscholastic-exam?className=${user.classTeacher}&section=${user.section}`,
                    {
                        withCredentials: true,
                        headers: {
                            Authorization: `Bearer ${authToken}`,
                        },
                    }
                );
                setCoScholasticExams(response?.data?.coScholasticExams || []);
            } catch (error) {
                console.error("Error fetching co-scholastic exams:", error);
            }
        };
        fetchCoScholasticExams();
    }, [authToken, user?.classTeacher, user?.section]);

    useEffect(() => {
        const fetchStudents = async () => {
            if (!user?.classTeacher || !user?.section) {
                console.warn("User classTeacher or section not found.");
                return;
            }

            const param = {
                class: user.classTeacher,
                section: user.section
            };

            setIsLoader(true);
            try {
                const response = await getAllStudents(param, session);
                if (response?.success) {
                    setSubmittedData(response?.students?.data);
                } else {
                    toast.error(response?.message);
                }
            } catch (error) {
                console.error("Error fetching students:", error);
            } finally {
                setIsLoader(false);
            }
        };

        fetchStudents();
    }, [user?.classTeacher, user?.section, setIsLoader, session]); // Fixed dependencies to prevent infinite calls

    useEffect(() => {
        if (selectedCoScholasticExam && submittedData.length > 0) {
            // Initialize co-scholastic marks for each student with the areas from selected exam
            const areas = selectedCoScholasticExam.areas || [];
            const updatedData = submittedData.map(student => {
                const existingMarks = student.coScholasticMarks || [];
                const newMarks = areas.map(area => {
                    // Check if this area already has marks for this co-scholastic exam
                    const existingMark = existingMarks.find(
                        mark => mark.areaName === area.name && mark.coScholasticExamId === selectedCoScholasticExam.coScholasticExamId
                    );
                    return existingMark || {
                        areaName: area.name,
                        grade: "A",
                        coScholasticExamId: selectedCoScholasticExam.coScholasticExamId
                    };
                });

                return {
                    ...student,
                    coScholasticMarks: newMarks
                };
            });
            setSubmittedData(updatedData);
        }
    }, [selectedCoScholasticExam, submittedData.length]);

    const handleCoScholasticExamChange = (event) => {
        const selectedExamId = event.target.value;
        const exam = coScholasticExams.find((e) => e.coScholasticExamId === selectedExamId);
        setSelectedCoScholasticExam(exam);
    };

    // ✅ Function to Change Grades for Individual Students
    const handleGradeChange = (studentIndex, areaIndex, newGrade) => {
        const newData = [...submittedData];
        newData[studentIndex].coScholasticMarks[areaIndex].grade = newGrade;
        setSubmittedData(newData);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedCoScholasticExam) {
            toast.error("Please select a co-scholastic exam before submitting.");
            return;
        }

        // Filter out unselected students
        const filteredStudents = submittedData.filter((_, index) => selectedStudents.includes(index));

        // Construct the payload
        const formattedData = {
            coScholasticExamId: selectedCoScholasticExam.coScholasticExamId,
            studentsMarks: filteredStudents.map(student => ({
                studentId: student.studentId,
                className: user.classTeacher,
                section: user.section,
                coScholasticMarks: student.coScholasticMarks || []
            }))
        };

        if (formattedData.studentsMarks.length === 0) {
            toast.warn("No students selected to submit co-scholastic marks.");
            return;
        }

        console.log("🚀 Sending Co-Scholastic Data to API:", JSON.stringify(formattedData, null, 2));

        try {
            const response = await axios.put(
                "https://api.digitalvidyasaarthi.in/api/v1/marks/coscholastic-marks/bulkupload",
                formattedData,
                {
                    withCredentials: true,
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            if (response?.data?.success) {
                toast.success("Co-Scholastic Marks saved successfully!");
            }
        } catch (error) {
            console.error("❌ Error submitting co-scholastic marks:", error);
            toast.error("Error submitting co-scholastic marks: " + (error.response?.data?.message || error.message));
        }
    };

    // Checkbox Handlers
    const handleSelectAll = (event) => {
        if (event.target.checked) {
            setSelectedStudents(submittedData.map((_, index) => index)); // Select all indices
        } else {
            setSelectedStudents([]); // Clear selection
        }
    };

    const handleStudentSelect = (index) => {
        if (selectedStudents.includes(index)) {
            setSelectedStudents(selectedStudents.filter((i) => i !== index)); // Deselect
        } else {
            setSelectedStudents([...selectedStudents, index]); // Select
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6">
            {/* Header Section */}
            <div className="mb-6">
                <PageHeaderWithBreadcrumb
                    breadcrumbItems={BreadcrumbList.teacherDashboard}
                    title="Co-Scholastic Marks"
                />
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Students</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{submittedData.length}</p>
                        </div>
                        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                            <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Selected Students</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{selectedStudents.length}</p>
                        </div>
                        <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full">
                            <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Selected Exam</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white truncate">
                                {selectedCoScholasticExam?.name || 'None'}
                            </p>
                        </div>
                        <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                            <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Activities</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {submittedData[0]?.coScholasticMarks?.length || 0}
                            </p>
                        </div>
                        <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full">
                            <svg className="w-6 h-6 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            {/* Configuration Section */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Exam Configuration & Activity Management
                </h3>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Co-Scholastic Exam Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Select Co-Scholastic Exam <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={selectedCoScholasticExam?.coScholasticExamId || ""}
                            onChange={handleCoScholasticExamChange}
                            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        >
                            <option value="">-- Select Co-Scholastic Exam --</option>
                            {coScholasticExams?.map((exam) => (
                                <option key={exam.coScholasticExamId} value={exam.coScholasticExamId}>
                                    🏆 {exam.name} ({exam.term})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Students Table */}
            {selectedCoScholasticExam ? (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex justify-between items-center">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    Co-Scholastic Assessment
                                </h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                    Assign grades for co-scholastic activities
                                </p>
                            </div>
                            <div className="flex items-center space-x-4">
                                <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                    <input
                                        type="checkbox"
                                        onChange={handleSelectAll}
                                        checked={selectedStudents.length === submittedData.length && submittedData.length > 0}
                                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span>Select All Students</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                                    <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600">
                                        Select
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600">
                                        Roll No
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600">
                                        Student Name
                                    </th>
                                    <th className="px-4 py-3 text-center font-semibold border-b border-gray-200 dark:border-gray-600">
                                        Co-Scholastic Activities
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {submittedData?.map((val, ind) => (
                                    <tr key={ind}>
                                        <td className="px-5 py-2 border-b border-gray-200 bg-white text-sm">
                                            <input
                                                type="checkbox"
                                                checked={selectedStudents.includes(ind)}
                                                onChange={() => handleStudentSelect(ind)}
                                            />
                                        </td>
                                        <td className="px-5 py-2 border-b border-gray-200 bg-white text-sm">
                                            {val.rollNo}
                                        </td>
                                        <td className="px-5 py-2 border-b border-gray-200 bg-white text-sm">
                                            {val.studentName}
                                        </td>
                                        <td className="px-5 py-2 border-b border-gray-200 bg-white text-sm">
                                            {val.coScholasticMarks?.map((activity, activityIndex) => (
                                                <div key={activityIndex} className="flex gap-2">
                                                    <span>{activity.areaName}</span>
                                                    <input
                                                        type="text"
                                                        value={activity.grade}
                                                        onChange={(e) =>
                                                            handleGradeChange(ind, activityIndex, e.target.value)
                                                        }
                                                        className="border px-2 outline-none w-16" // Adjust width as needed
                                                    />
                                                </div>
                                            ))}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-6 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex justify-end">
                            <button
                                onClick={handleSubmit}
                                disabled={selectedStudents.length === 0}
                                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 text-white px-8 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg disabled:transform-none disabled:cursor-not-allowed"
                            >
                                Submit Co-Scholastic Marks ({selectedStudents.length} students)
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-8 text-center">
                    <svg className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        Select an Exam
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                        Please select an exam to start assigning co-scholastic marks.
                    </p>
                </div>
            )}
        </div>
    );
};

export default CoScholasticMarks;
// import { useStateContext } from "../../contexts/ContextProvider";
// import { Button } from "@mui/material";
// import axios from "axios";
// import { toast } from "react-toastify";

// import { getAllStudents } from "../../Network/TeacherApi";

// const CoScholasticMarks = () => {
//     const { currentColor, setIsLoader } = useStateContext();
//     const authToken = localStorage.getItem("token");
//     const user = JSON.parse(localStorage.getItem("user"));

//     const [submittedData, setSubmittedData] = useState([]);
//     const [selectedExam, setSelectedExam] = useState(null);
//     const [examData, setExamData] = useState([]);
//     const [newActivity, setNewActivity] = useState("");

//     const param = {
//         class: user?.classTeacher,
//         section: user?.section
//     };

//     useEffect(() => {
//         const fetchExams = async () => {
//             try {
//                 const response = await axios.get(
//                     `https://api.digitalvidyasaarthi.in/api/v1/exam/exams?classNames=${param?.class}&section=${param?.section}`,
//                     {
//                         withCredentials: true,
//                         headers: {
//                             Authorization: `Bearer ${authToken}`,
//                         },
//                     }
//                 );
//                 setExamData(response?.data?.exams);
//             } catch (error) {
//                 console.error("Error fetching exams:", error);
//             }
//         };
//         fetchExams();
//     }, []);

//     useEffect(() => {
//         const fetchStudents = async () => {
//             setIsLoader(true);
//             try {
//                 const response = await getAllStudents(param);
//                 if (response?.success) {
//                     setSubmittedData(response?.students?.data);
//                 } else {
//                     toast.error(response?.message);
//                 }
//             } catch (error) {
//                 console.error("Error fetching students:", error);
//             } finally {
//                 setIsLoader(false);
//             }
//         };

//         fetchStudents();
//     }, []);

//     const handleExamChange = (event) => {
//         const selectedExamId = event.target.value;
//         const exam = examData.find((e) => e.examId === selectedExamId);
//         setSelectedExam(exam);
//     };

//     // ✅ Function to Add New Activity to All Students
//     const handleAddActivity = () => {
//         if (!newActivity.trim()) {
//             toast.error("Please enter an activity name.");
//             return;
//         }

//         const newData = submittedData.map(student => ({
//             ...student,
//             coScholasticMarks: [
//                 ...(student.coScholasticMarks || []),
//                 { areaName: newActivity, grade: "A" }
//             ]
//         }));

//         setSubmittedData(newData);
//         setNewActivity("");
//         toast.success(`"${newActivity}" added to all students!`);
//     };

//     // ✅ Function to Change Grades for Individual Students
//     const handleGradeChange = (studentIndex, activityIndex, newGrade) => {
//         const newData = [...submittedData];
//         newData[studentIndex].coScholasticMarks[activityIndex].grade = newGrade;
//         setSubmittedData(newData);
//     };

//     const handleSubmit = async (e) => {
//         e.preventDefault();
    
//         if (!selectedExam) {
//             toast.error("Please select an exam before submitting.");
//             return;
//         }
    
//         // Construct the payload
//         const formattedData = {
//             examId: selectedExam.examId, // Placing examId at root level
//             studentsMarks: submittedData.map(student => ({
//                 studentId: student.studentId,
//                 className: param.class,
//                 section: param.section,
//                 coScholasticMarks: student.coScholasticMarks || [] // Ensure this is always an array
//             }))
//         };
    
//         if (formattedData.studentsMarks.length === 0) {
//             toast.warn("No students found to submit co-scholastic marks.");
//             return;
//         }
    
//         console.log("🚀 Sending Co-Scholastic Data to API:", JSON.stringify(formattedData, null, 2));
    
//         try {
//             const response = await axios.put(
//                 "https://api.digitalvidyasaarthi.in/api/v1/marks/marksbulkupload",
//                 formattedData,
//                 {
//                     withCredentials: true,
//                     headers: {
//                         Authorization: `Bearer ${authToken}`,
//                         "Content-Type": "application/json",
//                     },
//                 }
//             );
    
//             if (response?.data?.success) {
//                 toast.success("Co-Scholastic Marks updated successfully!");
//             }
//         } catch (error) {
//             console.error("❌ Error submitting co-scholastic marks:", error);
//             toast.error("Error submitting co-scholastic marks: " + (error.response?.data?.message || error.message));
//         }
//     };
    
//     return (
//         <>
//             <div className="mt-12 md:mt-0 p-4">
//                 <div
//                     className="rounded-tl-lg border rounded-tr-lg text-white text-[12px] lg:text-lg py-2"
//                     style={{
//                         background: `linear-gradient(to bottom, ${currentColor}, #8d8b8b)`,
//                     }}
//                 >
//                     <p className="px-5">Allot Co-Scholastic Marks</p>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
//                     {/* Exam Selection */}
//                     <div className="flex flex-col">
//                         <label htmlFor="examSelector">Select Exam:</label>
//                         <select
//                             id="examSelector"
//                             className="outline-none border-2"
//                             value={selectedExam?.examId || ""}
//                             onChange={handleExamChange}
//                             style={{ padding: "8px", width: "100%", maxWidth: "300px" }}
//                         >
//                             <option value="">-- Select an Exam --</option>
//                             {examData?.map((exam) => (
//                                 <option key={exam.examId} value={exam.examId}>
//                                     {exam.name}
//                                 </option>
//                             ))}
//                         </select>
//                     </div>
//                 </div>

//                 {/* Input Field & Button to Add Activity */}
//                 <div className="flex gap-2 mt-5">
//                     <input
//                         type="text"
//                         placeholder="Enter Activity Name"
//                         value={newActivity}
//                         onChange={(e) => setNewActivity(e.target.value)}
//                         className="border px-2 py-1 outline-none"
//                     />
//                     <Button
//                         onClick={handleAddActivity}
//                         style={{ background: currentColor, color: "white" }}
//                     >
//                         Add Activity
//                     </Button>
//                 </div>

//                 {/* Students Table */}
//                 {selectedExam && (
//                     <div className="overflow-x-auto mt-5">
//                         <table className="min-w-full leading-normal">
//                             <thead>
//                                 <tr>
//                                     <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
//                                         ID
//                                     </th>
//                                     <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
//                                         Name
//                                     </th>
//                                     <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
//                                         Co-Scholastic Marks
//                                     </th>
//                                 </tr>
//                             </thead>
//                             <tbody>
//                                 {submittedData?.map((val, ind) => (
//                                     <tr key={ind}>
//                                         <td className="px-5 py-2 border-b border-gray-200 bg-white text-sm">
//                                             {val.admissionNumber}
//                                         </td>
//                                         <td className="px-5 py-2 border-b border-gray-200 bg-white text-sm">
//                                             {val.studentName}
//                                         </td>
//                                         <td className="px-5 py-2 border-b border-gray-200 bg-white text-sm">
//                                             {val.coScholasticMarks?.map((activity, activityIndex) => (
//                                                 <div key={activityIndex} className="flex gap-2">
//                                                     <span>{activity.areaName}</span>
//                                                     <select
//                                                         value={activity.grade}
//                                                         onChange={(e) =>
//                                                             handleGradeChange(ind, activityIndex, e.target.value)
//                                                         }
//                                                         className="border px-2 outline-none"
//                                                     >
//                                                         <option value="A">A</option>
//                                                         <option value="B">B</option>
//                                                         <option value="C">C</option>
//                                                         <option value="D">D</option>
//                                                         <option value="D">E</option>
//                                                         <option value="D">F</option>
//                                                     </select>
//                                                 </div>
//                                             ))}
//                                         </td>
//                                     </tr>
//                                 ))}
//                             </tbody>
//                         </table>

//                         <Button onClick={handleSubmit} style={{ background: currentColor, color: "white" }}>
//                             Submit Co-Scholastic Marks
//                         </Button>
//                     </div>
//                 )}
//             </div>
           
//         </>
//     );
// };

// export default CoScholasticMarks;




// import React, { useState, useEffect } from "react";
// import { useStateContext } from "../../contexts/ContextProvider";
// import { Button, IconButton } from "@mui/material";
// import axios from "axios";
// import { toast } from "react-toastify";
// import StudentMarks from "./StudentMarks";
// import { getAllStudents } from "../../Network/TeacherApi";

// const CoScholasticMarks = () => {
//     const { currentColor, setIsLoader } = useStateContext();
//     const authToken = localStorage.getItem("token");
//     const user = JSON.parse(localStorage.getItem("user"));

//     const [submittedData, setSubmittedData] = useState([]);
//     const [selectedExam, setSelectedExam] = useState(null);
//     const [selectedSubject, setSelectedSubject] = useState(null);
//     const [selectedAssessment, setSelectedAssessment] = useState(null);
//     const [subjects, setSubjects] = useState([]);
//     const [assessments, setAssessments] = useState([]);
//     const [selectAll, setSelectAll] = useState(false);
//     const [examData, setExamData] = useState([]);
//     const CO_SCHOLASTIC_OPTION = "Co-Scholastic";
//     const [globalActivityName, setGlobalActivityName] = useState("");
//     const [studentMarks, setStudentMarks] = useState({});

//     const param = {
//         class: user?.classTeacher,
//         section: user?.section
//     };

//     useEffect(() => {
//         const fetchExams = async () => {
//             try {
//                 const response = await axios.get(
//                     `https://api.digitalvidyasaarthi.in/api/v1/exam/exams?classNames=${param?.class}&section=${param?.section}`,
//                     {
//                         withCredentials: true,
//                         headers: {
//                             Authorization: `Bearer ${authToken}`,
//                         },
//                     }
//                 );
//                 setExamData(response?.data?.exams);
//             } catch (error) {
//                 console.error("Error fetching exams:", error);
//             }
//         };
//         fetchExams();
//     }, []);

//     useEffect(() => {
//         const fetchStudents = async () => {
//             setIsLoader(true);
//             try {
//                 const response = await getAllStudents(param);
//                 if (response?.success) {
//                     setSubmittedData(response?.students?.data);
//                 } else {
//                     toast.error(response?.message);
//                 }
//             } catch (error) {
//                 console.error("Error fetching students:", error);
//             } finally {
//                 setIsLoader(false);
//             }
//         };

//         fetchStudents();
//     }, []);


//     const handleExamChange = (event) => {
//         const selectedExamId = event.target.value;
//         const exam = examData.find((e) => e.examId === selectedExamId);
//         setSelectedExam(exam);
//         setSelectedSubject(null);
//         setSelectedAssessment(null);
//         setSubjects(exam?.subjects || []);
//         setStudentMarks({});
//     };

//     const handleSubjectChange = (event) => {
//         const subjectName = event.target.value;
//         const subject = selectedExam.subjects.find((s) => s.name === subjectName);
//         setSelectedSubject(subject);
//         setSelectedAssessment(null);
//         setAssessments(subject?.assessments || []);
//         setStudentMarks({});

//     };
//     const handleAssessmentsChange = (event) => {
//         const assessmentName = event.target.value;
//         const assessment = selectedSubject.assessments.find((a) => a.name === assessmentName);
//         setSelectedAssessment(assessment)
//     }
//     const handleInputChange = (studentId, value) => {

//         setStudentMarks(prev => ({
//             ...prev,
//             [studentId]: value
//         }));
//     };

//     const handleSelectAll = () => {
//         const newSelectAll = !selectAll;
//         const newData = submittedData.map((data) => ({
//             ...data,
//             selected: newSelectAll,
//         }));
//         setSubmittedData(newData);
//         setSelectAll(newSelectAll);
//     };

//     const handleCheckboxChange = (index, isChecked) => {
//         const newData = [...submittedData];
//         newData[index].selected = isChecked;
//         setSubmittedData(newData);

//         const allSelected = newData.every((data) => data.selected);
//         setSelectAll(allSelected);
//     };

//     const handleGlobalActivityChange = (event) => {
//         setGlobalActivityName(event.target.value);
//     };

//     const handleAddCoScholastic = () => {
//         if (globalActivityName.trim() === "") {
//             toast.error("Please enter activity name");
//             return;
//         }
//         const newData = submittedData.map((student) => ({
//             ...student,
//             coScholasticMarks: [
//                 ...student.coScholasticMarks,
//                 { activityName: globalActivityName, grade: "A" },
//             ],
//         }));
//         setSubmittedData(newData);
//         setGlobalActivityName("");
//     };

//     const handleCoScholasticChange = (studentIndex, activityIndex, field, value) => {
//         const newData = [...submittedData];
//         newData[studentIndex].coScholasticMarks[activityIndex][field] = value;
//         setSubmittedData(newData);
//     };

//     const handleRemoveCoScholastic = (studentIndex, activityIndex) => {
//         const newData = [...submittedData];
//         newData[studentIndex].coScholasticMarks.splice(activityIndex, 1);
//         setSubmittedData(newData);
//     };

//     const handleSubmit = async (e) => {
//         e.preventDefault();

//         const studentsMarks = [];

//         for (const student of submittedData) {
//             if (!student.selected) continue;

//             const studentId = student.studentId;

//             const assessmentData = {
//                 assessmentName: selectedAssessment.name,
//                 marksObtained: studentMarks[studentId],
//             };

//             studentsMarks.push({
//                 studentId: student.studentId,
//                 className: param.class,
//                 section: param.section,
//                 marks: [
//                     {
//                         subjectName: selectedSubject.name,
//                         assessments: [assessmentData],
//                     },
//                 ],
//             });
//         }

//         if (studentsMarks.length === 0) {
//             toast.warn("No students selected, or no marks entered.");
//             return;
//         }

//         const postData = {
//             examId: selectedExam.examId,
//             studentsMarks: studentsMarks,
//         };

//         try {
//             const response = await axios.post(
//                 "https://api.digitalvidyasaarthi.in/api/v1/marks/marksbulkupload",
//                 postData,
//                 {
//                     withCredentials: true,
//                     headers: {
//                         Authorization: `Bearer ${authToken}`,
//                         "Content-Type": "application/json",
//                     },
//                 }
//             );

//             if (response?.data) {
//                 toast.success("Marks submitted successfully!");
//                 setStudentMarks({});
//             }
//         } catch (error) {
//             console.error("Error submitting marks:", error);
//             toast.error("Error submitting marks.");
//         }
//     };

//     const THEAD = [
//         <input type="checkbox" checked={selectAll} onChange={handleSelectAll} />,
//         "ID",
//         "Name",
//         selectedSubject && selectedSubject.name !== CO_SCHOLASTIC_OPTION ? `Marks for ${selectedSubject.name}` : null,
//         selectedSubject && selectedSubject.name === CO_SCHOLASTIC_OPTION ? "Co-Scholastic Marks" : null,
//     ].filter(Boolean);

//     return (
//         <>
//             <div className="mt-12 md:mt-0 p-4">
//                 <div
//                     className="rounded-tl-lg border rounded-tr-lg text-white text-[12px] lg:text-lg py-2"
//                     style={{
//                         background: `linear-gradient(to bottom, ${currentColor}, #8d8b8b)`,
//                     }}
//                 >
//                     <p className="px-5">Allot Marks</p>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
//                     {/* Exam Selection */}
//                     <div className="flex flex-col">
//                         <label htmlFor="examSelector">Select Exam:</label>
//                         <select
//                             id="examSelector"
//                             className="outline-none border-2"
//                             value={selectedExam?.examId || ""}
//                             onChange={handleExamChange}
//                             style={{ padding: "8px", width: "100%", maxWidth: "300px" }}
//                         >
//                             <option value="">-- Select an Exam --</option>
//                             {examData?.map((exam) => (
//                                 <option key={exam.examId} value={exam.examId}>
//                                     {exam.name}
//                                 </option>
//                             ))}
//                         </select>
//                     </div>

//                     {/* Subject Selection */}
//                     {selectedExam && (
//                         <div className="flex flex-col">
//                             <label htmlFor="subjectSelector">Select Subject:</label>
//                             <select
//                                 id="subjectSelector"
//                                 className="outline-none border-2"
//                                 value={selectedSubject?.name || ""}
//                                 onChange={handleSubjectChange}
//                                 style={{ padding: "8px", width: "100%", maxWidth: "300px" }}
//                             >
//                                 <option value="">-- Select a Subject --</option>
//                                 {/*<option key={CO_SCHOLASTIC_OPTION} value={CO_SCHOLASTIC_OPTION}>*/}
//                                 {/*    {CO_SCHOLASTIC_OPTION}*/}
//                                 {/*</option>*/}
//                                 {subjects?.map((subject) => (
//                                     <option key={subject.name} value={subject.name}>
//                                         {subject.name}
//                                     </option>
//                                 ))}
//                             </select>
//                         </div>
//                     )}

//                     {/* Assessment Selection */}
//                     {selectedSubject && (
//                         <div className="flex flex-col">
//                             <label htmlFor="assessmentSelector">Select Assessment:</label>
//                             <select
//                                 id="assessmentSelector"
//                                 className="outline-none border-2"
//                                 value={selectedAssessment?.name || ""}
//                                 onChange={handleAssessmentsChange}
//                                 style={{ padding: "8px", width: "100%", maxWidth: "300px" }}
//                             >
//                                 <option value="">-- Select an Assessment --</option>
//                                 {assessments?.map((assessment) => (
//                                     <option key={assessment.name} value={assessment.name}>
//                                         {assessment.name}
//                                     </option>
//                                 ))}
//                             </select>
//                         </div>
//                     )}
//                 </div>

//                 {selectedSubject && selectedSubject.name === CO_SCHOLASTIC_OPTION && (
//                     <div className="p-2">
//                         <label htmlFor="globalActivity">Activity Name:</label>
//                         <input
//                             type="text"
//                             id="globalActivity"
//                             placeholder="Enter Activity Name"
//                             value={globalActivityName}
//                             onChange={handleGlobalActivityChange}
//                             className="border px-2 py-1  outline-none w-[180px]"
//                         />
//                         <Button
//                             onClick={handleAddCoScholastic}
//                             style={{ background: currentColor, color: "white", marginLeft: "5px" }}
//                         >
//                             Add Activity
//                         </Button>
//                     </div>
//                 )}

//                 {selectedAssessment && (
//                     <div className="overflow-x-auto">
//                         <table className="min-w-full leading-normal">
//                             <thead>
//                                 <tr>
//                                     {THEAD?.map((header, index) => (
//                                         <th
//                                             key={index}
//                                             className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider"
//                                         >
//                                             {header}
//                                         </th>
//                                     ))}
//                                 </tr>
//                             </thead>
//                             <tbody>
//                                 {submittedData?.map((val, ind) => (
//                                     <tr key={ind}>
//                                         <td className="px-5 py-2 border-b border-gray-200 bg-white text-sm">
//                                             <input
//                                                 type="checkbox"
//                                                 checked={val.selected}
//                                                 onChange={(e) => handleCheckboxChange(ind, e.target.checked)}
//                                             />
//                                         </td>
//                                         <td className="px-5 py-2 border-b border-gray-200 bg-white text-sm">
//                                             {val.admissionNumber}
//                                         </td>
//                                         <td className="px-5 py-2 border-b border-gray-200 bg-white text-sm">
//                                             {val.studentName}
//                                         </td>
//                                         {selectedSubject && selectedSubject.name !== CO_SCHOLASTIC_OPTION && (
//                                             <td className="px-5 py-2 border-b border-gray-200 bg-white text-sm">
//                                                 <input
//                                                     className="border-2 outline-none w-[60px] px-2"
//                                                     type="number"
//                                                     value={studentMarks[val.studentId] || ""}
//                                                     onChange={(e) => handleInputChange(val.studentId, e.target.value)}
//                                                 />
//                                             </td>
//                                         )}
//                                         {selectedSubject && selectedSubject.name === CO_SCHOLASTIC_OPTION && (
//                                             <td className="px-5 py-2 border-b border-gray-200 bg-white text-sm">
//                                                 <div>
//                                                     {val?.coScholasticMarks?.map((activity, activityIndex) => (
//                                                         <div className="flex gap-2" key={activityIndex}>
//                                                             <span>{activity.activityName}</span>
//                                                             <select
//                                                                 value={activity.grade}
//                                                                 onChange={(e) =>
//                                                                     handleCoScholasticChange(
//                                                                         ind,
//                                                                         activityIndex,
//                                                                         "grade",
//                                                                         e.target.value
//                                                                     )
//                                                                 }
//                                                                 className="border px-2   outline-none "
//                                                             >
//                                                                 <option value="A">A</option>
//                                                                 <option value="B">B</option>
//                                                                 <option value="C">C</option>
//                                                                 <option value="D">D</option>
//                                                             </select>
//                                                         </div>
//                                                     ))}
//                                                 </div>
//                                             </td>
//                                         )}
//                                     </tr>
//                                 ))}
//                             </tbody>
//                         </table>

//                         <Button
//                             className="w-full"
//                             onClick={handleSubmit}
//                             style={{
//                                 marginTop: "10px",
//                                 background: currentColor,
//                                 color: "white",
//                             }}
//                         >
//                             Submit
//                         </Button>
//                     </div>
//                 )}
//             </div>
//             <StudentMarks />
//         </>
//     );
// };

// export default CoScholasticMarks;
