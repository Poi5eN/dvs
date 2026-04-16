import React, { useEffect, useState, useRef } from "react";
import { FaTrash, FaBook, FaCalendar, FaClock } from "react-icons/fa";

import { useStateContext } from "../../contexts/ContextProvider";
import {  getAdminRouteExams } from "../../Network/TeacherApi";
import moment from "moment";

const ViewExam = () => {
  const { currentColor,setIsLoader } = useStateContext();
  const [examData, setExamData] = useState([]);
  const isMobile = window.innerWidth <= 768;
  const tableRef = useRef();
  const user = JSON.parse(localStorage.getItem("user"));
     const param = {
            class: user?.classTeacher,
            section: user?.section
        }

  const getExams = async () => {
    setIsLoader(true)
    try {
      const response = await getAdminRouteExams(param)
      if (response?.success) {
        setExamData(response?.exams);
        setIsLoader(false)
      }
    } catch (error) {
      console.log("error", error)
    }
    finally{
      setIsLoader(false)
    }
  }


  useEffect(() => {
    getExams()
  }, []);
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch (e) {
      return "N/A";
    }
  };

  const renderMobileExamCards = () => {
    return (
      <div className="space-y-4">
        {examData?.length > 0 ? examData.map((exam, index) => {
          const now = new Date();
          const startDate = new Date(exam?.startDate);
          const endDate = new Date(exam?.endDate);

          let status = "upcoming";
          let statusColor = "bg-blue-100 text-blue-800";

          if (startDate <= now && endDate >= now) {
            status = "active";
            statusColor = "bg-green-100 text-green-800";
          } else if (endDate < now) {
            status = "completed";
            statusColor = "bg-gray-100 text-gray-800";
          }

          return (
            <div key={index} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
              {/* Header */}
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold">
                      {exam.classNames?.map((val) => val)}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{exam.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Class {exam.classNames?.map((val) => val)} - Section {exam?.sections?.map((val) => val)}
                    </p>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusColor}`}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </span>
              </div>

              {/* Exam Details */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Exam Type</p>
                  <p className="text-sm text-gray-900 dark:text-white">{exam.examType}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Grade System</p>
                  <p className="text-sm text-gray-900 dark:text-white">{exam.gradeSystem || "N/A"}</p>
                </div>
              </div>

              {/* Date Range */}
              <div className="mb-4">
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  <FaCalendar />
                  <span>{moment(exam?.startDate).format("DD MMM YYYY")} - {moment(exam?.endDate).format("DD MMM YYYY")}</span>
                </div>
              </div>

              {/* Subjects */}
              {exam.subjects && exam.subjects.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Subjects ({exam.subjects.length})</p>
                  <div className="space-y-2">
                    {exam.subjects.slice(0, 3).map((subject, subIndex) => (
                      <div key={subIndex} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <FaBook className="text-blue-500 text-sm" />
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {subject?.name || subject?.subjectName}
                          </span>
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">
                          <div>Total Marks: {subject?.totalMarks}</div>
                          <div className="flex items-center gap-1 mt-1">
                            <FaClock />
                            <span>{formatDate(subject?.examDate)} - {subject?.startTime} to {subject?.endTime}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                    {exam.subjects.length > 3 && (
                      <div className="text-xs text-gray-500 dark:text-gray-400 text-center py-2">
                        +{exam.subjects.length - 3} more subjects
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        }) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-center border border-gray-200 dark:border-gray-700">
            <svg className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No Examinations Found
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Create your first examination to get started.
            </p>
          </div>
        )}
      </div>
    );
  };
  return (
    <div>
      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Exams</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{examData.length}</p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
              <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Upcoming Exams</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {examData.filter(exam => new Date(exam.startDate) > new Date()).length}
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full">
              <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Exams</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {examData.filter(exam => {
                  const now = new Date();
                  return new Date(exam.startDate) <= now && new Date(exam.endDate) >= now;
                }).length}
              </p>
            </div>
            <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full">
              <svg className="w-6 h-6 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Completed Exams</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {examData.filter(exam => new Date(exam.endDate) < new Date()).length}
              </p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
              <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div ref={tableRef}>
        {isMobile ? (
          renderMobileExamCards()
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                All Examinations
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Complete list of examinations for your class
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                    <th className="px-6 py-4 text-left font-semibold border-b border-gray-200 dark:border-gray-600">Class & Section</th>
                    <th className="px-6 py-4 text-left font-semibold border-b border-gray-200 dark:border-gray-600">Exam Period</th>
                    <th className="px-6 py-4 text-left font-semibold border-b border-gray-200 dark:border-gray-600">Exam Name</th>
                    <th className="px-6 py-4 text-left font-semibold border-b border-gray-200 dark:border-gray-600">Type</th>
                    <th className="px-6 py-4 text-left font-semibold border-b border-gray-200 dark:border-gray-600">Grade System</th>
                    <th className="px-6 py-4 text-left font-semibold border-b border-gray-200 dark:border-gray-600">Subjects</th>
                    <th className="px-6 py-4 text-center font-semibold border-b border-gray-200 dark:border-gray-600">Status</th>
                  </tr>
                </thead>
    
            {/* Table Body */}
          
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {examData?.length > 0 ? examData.map((val, ind) => {
                    const now = new Date();
                    const startDate = new Date(val?.startDate);
                    const endDate = new Date(val?.endDate);

                    let status = "upcoming";
                    let statusColor = "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";

                    if (startDate <= now && endDate >= now) {
                      status = "active";
                      statusColor = "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
                    } else if (endDate < now) {
                      status = "completed";
                      statusColor = "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";
                    }

                    return (
                      <tr key={ind} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        {/* Class & Section */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                              <span className="text-white font-bold text-sm">
                                {val?.classNames?.map((item) => item) || "N/A"}
                              </span>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900 dark:text-white">
                                Class {val?.classNames?.map((item) => item) || "N/A"}
                              </div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">
                                Section {val?.sections?.map((item) => item) || "N/A"}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Exam Period */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 dark:text-white">
                            <div className="flex items-center space-x-2">
                              <FaCalendar className="text-gray-400" />
                              <span>{moment(val?.startDate).format("DD MMM YYYY")}</span>
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              to {moment(val?.endDate).format("DD MMM YYYY")}
                            </div>
                          </div>
                        </td>

                        {/* Exam Name */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {val?.name || "N/A"}
                          </div>
                        </td>

                        {/* Exam Type */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                            {val?.examType || "N/A"}
                          </span>
                        </td>

                        {/* Grade System */}
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                          {val?.gradeSystem || "N/A"}
                        </td>

                        {/* Subjects */}
                        <td className="px-6 py-4">
                          {val?.subjects?.length > 0 ? (
                            <div className="space-y-2">
                              {val?.subjects?.slice(0, 2).map((subject, subIndex) => (
                                <div key={subIndex} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-2">
                                  <div className="flex items-center gap-2 mb-1">
                                    <FaBook className="text-blue-500 text-xs" />
                                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                                      {subject?.name}
                                    </span>
                                  </div>
                                  <div className="text-xs text-gray-600 dark:text-gray-400">
                                    <div>Marks: {subject?.totalMarks}</div>
                                    <div className="flex items-center gap-1 mt-1">
                                      <FaClock className="text-gray-400" />
                                      <span>{moment(subject?.startTime).format("DD-MM-YYYY hh:mm A")}</span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                              {val?.subjects?.length > 2 && (
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                  +{val?.subjects?.length - 2} more subjects
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-sm text-gray-500 dark:text-gray-400">No Subjects</span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusColor}`}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </span>
                        </td>
                      </tr>
                    );
                  }) : (
                    <tr>
                      <td colSpan="7" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center">
                          <svg className="w-16 h-16 text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                          </svg>
                          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                            No Examinations Found
                          </h3>
                          <p className="text-gray-600 dark:text-gray-400">
                            Create your first examination to get started.
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
            </tbody>
          </table>
        </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewExam;




// import React, { useEffect, useState, useRef } from "react";
// import { useStateContext } from "../../contexts/ContextProvider";
// import axios from "axios";

// import { FaTrash, FaBook, FaCalendar, FaClock, FaEdit } from "react-icons/fa";
// import { toast } from "react-toastify";
// import Loading from "../../Loading";
// import Tables from "../../Dynamic/Tables";

// const ViewExam = ({ onEdit }) => {
//     const { currentColor } = useStateContext();
   
//     const authToken = localStorage.getItem("token");
//     const [examData, setExamData] = useState([]);
//     const [loading, setLoading] = useState(false);
//     const isMobile = window.innerWidth <= 768;

//     const tableRef = useRef();
   
//     const getResult = async () => {
//         setLoading(true);
//         try {
//             let response = await axios.get(
//                 // `https://api.digitalvidyasaarthi.in/api/v1/adminRoute/exams?className=${user?.classTeacher}&section=${user?.section}`,
//                 "https://api.digitalvidyasaarthi.in/api/v1/adminRoute/exams",
//                 // "https://api.digitalvidyasaarthi.in/api/v1/exam/getExams",
//                 {
//                     withCredentials: true,
//                     headers: {
//                         Authorization: `Bearer ${authToken}`,
//                     },
//                 }
//             );
//             setExamData(response.data.exams);
//         } catch (error) {
//             console.error("Error fetching exams:", error);
//             toast.error(
//                 `Error: ${error?.response?.data?.message || "Something went wrong!"}`
//             );
//         } finally {
//             setLoading(false);
//         }
//     };
//     const handleDelete = async (examId) => {
//         setLoading(true);
//         try {
//             await axios.delete(
//                 `https://api.digitalvidyasaarthi.in/api/v1/exam/exams/${examId}`,
//                 {
//                     withCredentials: true,
//                     headers: {
//                         Authorization: `Bearer ${authToken}`,
//                     },
//                 }
//             );
//             toast.success("Exam Deleted Successfully");
//             getResult(); // Refresh exams after delete
//         } catch (error) {
//             toast.error(
//                 `Error: ${error?.response?.data?.message || "Something went wrong!"}`
//             );
//             console.error("Error deleting exam:", error);
//         } finally {
//             setLoading(false);
//         }
//     };
//     useEffect(() => {
//         getResult();
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, []);
//     const formatDate = (dateString) => {
//         try {
//             const date = new Date(dateString);
//             return date.toLocaleDateString(undefined, {
//                 year: "numeric",
//                 month: "short",
//                 day: "numeric",
//             });
//         } catch (e) {
//             return "N/A";
//         }
//     };


//     const THEAD = [

//         "Exam Name",
//         "Exam Type",
//         "Grade System",
//         "Subjects",
//         "Action",
//     ];

//     if (loading) {
//         return <Loading />
//     }

//    const renderMobileExamCards = () => {
//         return (
//             <div className="grid gap-4 sm:grid-cols-1 ">
//                 {examData.map((exam, index) => (
//                     <div key={index} className="bg-white rounded-lg shadow-md p-4 transition-transform hover:scale-105">
//                         <h3 className="text-lg font-semibold mb-2">{exam.name}</h3>
//                         <p><strong>Exam Type:</strong> {exam.examType}</p>
//                         <p><strong>Grade System:</strong> {exam.gradeSystem || "N/A"}</p>

//                         {exam.subjects && exam.subjects.length > 0 && (
//                           <div>
//                                <p><strong>Subjects:</strong></p>
//                                 {exam.subjects.map((subject, subIndex) => (
//                                   <div key={subIndex} className="mb-1 borer border-2 ">
//                                         <div className="flex items-center gap-1">
//                                             <FaBook className="text-gray-500" />
//                                             {subject?.name || subject?.subjectName}
//                                         </div>
//                                           <div className="flex space-x-1 items-center">
//                                              <FaCalendar className="text-gray-500 text-xs" />
//                                              <span>{formatDate(subject?.examDate)}</span>
//                                             <FaClock className="text-gray-500 text-xs" />
//                                              <span>
//                                               {subject?.startTime} to {subject?.endTime}
//                                               </span>
//                                          </div>
//                                     </div>
//                                 ))}
//                          </div>
//                          )}
//                            <div className="mt-4 flex items-center space-x-2">
//                                <button
//                                      onClick={() => onEdit(exam)}
//                                      className="text-blue-500 hover:text-blue-700 focus:outline-none"
//                                     disabled={loading}
//                                >
//                                 <FaEdit size={20} />
//                                </button>
//                              <button
//                                 onClick={() => handleDelete(exam._id)}
//                                 className="text-red-500 hover:text-red-700 focus:outline-none"
//                                 disabled={loading}
//                              >
//                                 <FaTrash size={20} />
//                             </button>
//                         </div>

//                     </div>
//                 ))}
//             </div>
//         );
//     };
//     return (
//          <div className="p-3">
           
//              <h1 className="text-xl text-center font-bold uppercase" 
//           style={{color:currentColor}}
//           >All exam</h1>
//              <div ref={tableRef}>
//              {isMobile ? (
//                     renderMobileExamCards()
//                    ) : (
//                      <Tables
//                         thead={THEAD}
//                         tbody={examData.map((val, ind) => ({

//                             "Exam Name": val?.name,
//                             "Exam Type": val?.examType,
//                             "Grade System": val?.gradeSystem || "N/A",
//                             "subject": val?.subjects?.length > 0 && (val?.subjects?.map((subject, subIndex) => (
//                                 <div key={subIndex} className="mb-1 ">
//                                     <div className="flex items-center gap-1">
//                                         <FaBook className="text-gray-500" />
//                                         {subject?.name || subject?.subjectName}
//                                     </div>
//                                     <div className="flex space-x-1 items-center">
//                                         <FaCalendar className="text-gray-500 text-xs" />
//                                         <span>{formatDate(subject?.examDate)}</span>
//                                         <FaClock className="text-gray-500 text-xs" />
//                                         <span>
//                                             {subject?.startTime} to {subject?.endTime}
//                                         </span>
//                                     </div>
//                                 </div>
//                             ))),
//                             "Action": <div className="flex items-center space-x-2">
//                                 <button
//                                     onClick={() => onEdit(val)}
//                                     className="text-blue-500 hover:text-blue-700 focus:outline-none"
//                                     disabled={loading}
//                                 >
//                                     <FaEdit size={20} />
//                                 </button>
//                                 <button
//                                     onClick={() => handleDelete(val._id)}
//                                     className="text-red-500 hover:text-red-700 focus:outline-none"
//                                     disabled={loading}
//                                 >
//                                     <FaTrash size={20} />
//                                 </button>
//                             </div>
//                          }))}

//                      />
//                    )}
//                 </div>
//           </div>
//     );
// };

// export default ViewExam;
