import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "tailwindcss/tailwind.css"; // Ensure this path is correct
import { useStateContext } from "../contexts/ContextProvider"; // Ensure path is correct
import { toast } from "react-toastify";
import Modal from "../Dynamic/Modal"; // Ensure path is correct
import Button from "../Dynamic/utils/Button"; // Ensure path is correct
import { getAllStudents } from "../Network/TeacherApi"; // Ensure path is correct
import moment from "moment";
import { createAttendance } from "../Network/ThirdPartyApi";
import PageHeaderWithBreadcrumb from "../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../Dynamic/BreadcrumbList";

// Helper function to get formatted date YYYY-MM
function getFormattedDate(date) {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  return `${year}-${month}`;
}

// Helper function to get days in a month
function getDaysInMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

const Attendance = () => {
  
  const authToken = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const session =JSON.parse(localStorage.getItem("session"))
  // const [loading, setLoading] = useState(false);
  const { currentColor, setIsLoader } = useStateContext();
  const [modalOpen, setModalOpen] = useState(false);
  const [students, setStudents] = useState([]);
  const [date, setDate] = useState(getFormattedDate(new Date()));
  const [daysInMonth, setDaysInMonth] = useState(getDaysInMonth(new Date()));
  const [currentDate, setCurrentDate] = useState("");
  const [studentAttendance, setStudentAttendance] = useState([]);
  const [studentTotalPresents, setStudentTotalPresents] = useState({});
  const [dataAvailable, setDataAvailable] = useState(false);
  const [hoverMessage, setHoverMessage] = useState("");

  // --- Fetch Students ---
  useEffect(() => {
    const fetchInitialStudents = async () => {
      if (!user?.classTeacher || !user?.section) {
        console.warn("User classTeacher or section not found in localStorage.");
        setStudents([]);
        return;
      }

      setIsLoader(true);
      const params = {
        class: user.classTeacher,
        section: user.section,
      };

      try {
        const response = await getAllStudents(params,session);
        // Use optional chaining and check if data exists and is an array
        if (response?.success && Array.isArray(response?.students?.data)) {
           // Ensure studentId exists before adding to state
          const studentsWithAttendance = response.students.data
            .filter(student => student.studentId) // Filter out students without studentId
            .map((student) => ({
              ...student,
              attendance: false, // Initialize attendance state for modal checkbox
            }))
            // Reversing might not be necessary unless you specifically want newest students first
            // .reverse();
          setStudents(studentsWithAttendance);
        } else {
          toast.error(response?.message || "Failed to fetch students or no student data found.");
          setStudents([]);
        }
      } catch (error) {
        console.error("Error fetching students:", error);
        toast.error("An error occurred while fetching students.");
        setStudents([]);
      } finally {
        setIsLoader(false);
      }
    };

    fetchInitialStudents();
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setIsLoader, user?.classTeacher, user?.section]); // Dependencies remain the same

   // --- Fetch Attendance Data for the Selected Month ---
   const fetchDataForMonth = useCallback(async () => {
    if (!authToken) {
      console.error("Auth token not found for fetching attendance.");
      toast.error("Authentication error. Please log in again.");
      setDataAvailable(false);
      setStudentAttendance([]);
      setStudentTotalPresents({});
      return;
    }

    const selectedMonthDate = new Date(date + "-01T00:00:00");
    if (isNaN(selectedMonthDate.getTime())) {
      console.error("Invalid date selected:", date);
      toast.error("Invalid month selected.");
      setDataAvailable(false);
      setStudentAttendance([]);
      setStudentTotalPresents({});
      return;
    }

    const year = selectedMonthDate.getFullYear();
    const month = selectedMonthDate.getMonth() + 1;

    try {
      const response = await axios.get(
        "https://api.digitalvidyasaarthi.in/api/v1/teacher/getAttendance",
        {
          params: { year, month },
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );

      if (response.data?.message && Array.isArray(response.data?.data)) {
        const attendanceData = response.data.data;
        setStudentAttendance(attendanceData);

        if (attendanceData.length > 0) {
          const totals = {};
          attendanceData.forEach((studentData) => {
            // Ensure studentId exists on the attendance record
            if (studentData.studentId && Array.isArray(studentData.attendanceData)) {
              const total = studentData.attendanceData.reduce(
                (sum, record) => sum + (record.present ? 1 : 0),
                0
              );
              totals[studentData.studentId] = total; // Use studentId as key
            } else {
               if(studentData.studentId) totals[studentData.studentId] = 0; // Initialize if array missing
            }
          });
          setStudentTotalPresents(totals);
          setDataAvailable(true);
        } else {
          setStudentAttendance([]);
          setStudentTotalPresents({});
          setDataAvailable(false);
        }
      } else {
        setStudentAttendance([]);
        setStudentTotalPresents({});
        setDataAvailable(false);
      }
    } catch (error) {
      console.error("Error while fetching attendance data:", error);
       if (error.response?.status === 404) {
            // Handle 404 gracefully - means no records for the month
            setStudentAttendance([]);
            setStudentTotalPresents({});
            setDataAvailable(false);
            // Optionally toast.info("No attendance records found for this month.");
        }
      else if (error.response) {
        toast.error(`Error fetching attendance: ${error.response.data?.message || error.response.statusText}`);
      } else if (error.request) {
        toast.error("Network error: Could not reach server to fetch attendance.");
      } else {
        toast.error("An error occurred while preparing to fetch attendance.");
      }
      // Ensure state is reset on error too
      setStudentAttendance([]);
      setStudentTotalPresents({});
      setDataAvailable(false);
    }
  }, [date, authToken]); // Dependencies for useCallback

  // Effect to call the memoized fetch function when dependencies change
  useEffect(() => {
    fetchDataForMonth();
  }, [fetchDataForMonth]);


  // --- Update Days in Month Display when Selected Month (date state) Changes ---
  useEffect(() => {
    const selectedMonthDate = new Date(date + "-01T00:00:00");
     if (!isNaN(selectedMonthDate.getTime())) {
         setDaysInMonth(getDaysInMonth(selectedMonthDate));
     } else {
         setDaysInMonth(30); // Default or handle error
     }
  }, [date]);

  // --- Set Current Date String for Modal Title (runs once on mount) ---
  useEffect(() => {
    setCurrentDate(moment(new Date()).format("DD-MMM-YYYY"));
  }, []);

  // --- Toggle Attendance State for a Single Student in Modal ---
  const toggleAttendance = (studentIdToToggle) => { // Use the correct identifier
    setStudents((prevStudents) =>
      prevStudents.map((student) =>
        // *** CHANGE: Compare using student.studentId ***
        student.studentId === studentIdToToggle
          ? { ...student, attendance: !student.attendance }
          : student
      )
    );
  };

  // --- Handle Submission of Today's Attendance from Modal ---
  // const handleSubmit = async () => {
  //   if (!authToken) {
  //      toast.error("Authentication error. Cannot submit attendance.");
  //      return;
  //   }
  //    if (students.length === 0) {
  //       toast.warn("No students loaded to submit attendance for.");
  //       return;
  //   }

  //   setLoading(true);

  //   const today = new Date();
  //   const formattedDate = moment(today).format("YYYY-MM-DD");

  //   const studentInfo = students.map((student) => ({
  //     // *** CHANGE: Use student.studentId ***
  //     studentId: student.studentId,
  //     rollNo: student.rollNo,
  //     present: student.attendance,
  //     date: formattedDate,
  //     className: student.class || user?.classTeacher, // Use 'class' if available on student, else fallback
  //     section: student.section || user?.section,
  //   }));

  //   if (!studentInfo.length || !studentInfo[0].className || !studentInfo[0].section) {
  //       toast.error("Cannot submit attendance. Class or Section information is missing.");
  //       setLoading(false);
  //       return;
  //   }


  //   try {
  //     const response = await axios.post(
  //       "https://api.digitalvidyasaarthi.in/api/v1/teacher/createAttendance",
  //       { attendanceRecords: studentInfo },
  //       {
  //         headers: {
  //           Authorization: `Bearer ${authToken}`,
  //           "Content-Type": "application/json",
  //         },
  //       }
  //     );

  //     if (response.data?.success) {
  //       toast.success("Attendance marked successfully!");
  //       setStudents((prevStudents) =>
  //         prevStudents.map((student) => ({
  //           ...student,
  //           attendance: false, // Reset checkboxes
  //         }))
  //       );
  //       setModalOpen(false);

  //       const currentMonthFormatted = getFormattedDate(new Date());
  //       if (date === currentMonthFormatted) {
  //           fetchDataForMonth();
  //       } else {
  //            toast.info("Attendance submitted. View the current month to see today's record.");
  //       }
  //     } else {
  //        toast.error(response.data?.message || "Failed to submit attendance. Please try again.");
  //     }

  //   } catch (error) {
  //     console.error("Error sending attendance data:", error);
  //     if (error.response?.data?.message) {
  //       toast.error(`Submission failed: ${error.response.data.message}`);
  //     } else if (error.response?.status === 401) {
  //         toast.error("Authentication failed. Please log in again.");
  //     } else {
  //       toast.error("A network or server error occurred while submitting attendance.");
  //     }
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleSubmit = async () => {

    setIsLoader(true)
    const today = new Date();
    const year = today.getFullYear();
    const month = (today.getMonth() + 1).toString().padStart(2, "0");
    const day = today.getDate().toString().padStart(2, "0");
    const formattedDate = `${year}-${month}-${day}`;
    const studentInfo = {
      attendanceRecords:students.map((student) => ({
      session:session,
      studentId: student.studentId,
      rollNo: student.rollNo,
      present: student.attendance,
      date: formattedDate,
      className: student.className,
      section: student.section,
    }))}

    try {
      const response=await createAttendance(studentInfo,session)
      if(response?.success){
        toast.success(response?.message)
        setStudents((prevStudents) =>
          prevStudents.map((student) => ({
            ...student,
            attendance: false,
          })))
          // fetchData()
          setIsLoader(false)
          setModalOpen(false)
      }
      else{
        setIsLoader(false)
        toast.error(response?.message)
      }
      // let response = await axios.post(
      //   "https://api.digitalvidyasaarthi.in/api/v1/teacher/createAttendance",
      //   {
      //     attendanceRecords: studentInfo,
      //   },
      //   {
      //     withCredentials: true,
      //     headers: {
      //       Authorization: `Bearer ${authToken}`,
      //     },
      //   }
      // ).then((response) => {
      //   setStudents((prevStudents) =>
      //     prevStudents.map((student) => ({
      //       ...student,
      //       attendance: false,
      //     }))
      //   )
      //   if (response) {
      //     fetchData()
      //     setIsLoader(false)
      //     setModalOpen(false)
      //   }

      // }).catch((error) => {
      //   fetchData();

      //   setIsLoader(false);
      //   toast.error(error.response.data.message)
      // })

    } catch (error) {
      console.error("Error sending attendance data:", error);
      setIsLoader(false);
    }
  };
  // --- Prepare Date Labels (Day numbers) for Monthly Grid Header ---
  const dateLabels = Array.from({ length: daysInMonth }, (_, dayIndex) => {
    return (dayIndex + 1).toString().padStart(2, "0");
  });

  // --- Hover Handlers for Grid Cells ---
  const handleMouseEnter = (studentName, formattedDate) => {
    const message = `Student: ${studentName}, Date: ${formattedDate}`;
    setHoverMessage(message);
  };

  const handleMouseLeave = () => {
    setHoverMessage("");
  };

   // --- Prepare Student Rows for the Monthly Attendance Grid ---
   const studentRows = React.useMemo(() => students.map((student, index) => {
    const studentMonthData = studentAttendance.find(
      // *** CHANGE: Find using student.studentId ***
      (data) => data.studentId === student.studentId
    );

    return (
      // *** CHANGE: Use student.studentId for key ***
      <tr key={student.studentId} className="hover:bg-gray-50">
        <td className="px-2 py-1 border text-center">{index + 1}</td>
        <td className="px-2 py-1 border whitespace-nowrap sticky left-0 bg-white hover:bg-gray-50 z-10 min-w-[150px]">
            {student.studentName}
        </td>
        {dateLabels.map((dayLabel) => {
          let cellContent = null;
          let cellDateStr = "";

          if (studentMonthData && Array.isArray(studentMonthData.attendanceData)) {
            const recordForDay = studentMonthData.attendanceData.find(
              (record) => {
                 try {
                    // Ensure record.date exists before trying to format
                    if (record.date) {
                        const recordDay = moment(record.date).format('DD');
                        return recordDay === dayLabel;
                    }
                    return false;
                 } catch (e) {
                     console.warn("Could not parse date from record:", record.date, e);
                     return false;
                 }
              }
            );

            if (recordForDay) {
              try {
                cellDateStr = recordForDay.date ? moment(recordForDay.date).format('DD-MM-YYYY') : "Invalid Date";
              } catch (e) {
                 cellDateStr = "Invalid Date";
                 console.warn("Could not format date for display:", recordForDay.date, e);
              }
              cellContent = (
                <span
                  className={recordForDay.present ? "text-green-600" : "text-red-600"}
                  onMouseEnter={() => handleMouseEnter(student.studentName, cellDateStr)}
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'help' }}
                >
                  {recordForDay.present ? "✅" : "❌"}
                </span>
              );
            }
          }
          // *** CHANGE: Use student.studentId in key ***
          return (
            <td key={`${student.studentId}-${dayLabel}`} className="px-2 py-1 border text-center">
              {cellContent ?? '-'} {/* Show '-' if no record */}
            </td>
          );
        })}
        <td className="px-2 py-1 border text-center font-semibold">
          {/* *** CHANGE: Access total using student.studentId *** */}
          {studentTotalPresents[student.studentId] ?? 0}
        </td>
      </tr>
    );
  // Dependencies for useMemo
  }), [students, studentAttendance, dateLabels, studentTotalPresents /* hover handlers are stable */]);



  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6">
      {/* Header Section */}
      <div className="mb-6">
        <PageHeaderWithBreadcrumb
          breadcrumbItems={BreadcrumbList.teacherDashboard}
          title="Attendance Management"
        />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Students</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{students.length}</p>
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
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Class</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{user?.classTeacher || 'N/A'}</p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full">
              <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Section</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{user?.section || 'N/A'}</p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
              <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Today's Date</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{currentDate}</p>
            </div>
            <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full">
              <svg className="w-6 h-6 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Mark Attendance Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Daily Attendance
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Mark attendance for today's class session
            </p>
          </div>
          <Button
            name="Mark Today's Attendance"
            onClick={() => setModalOpen(true)}
            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={students.length === 0}
          />
        </div>
      </div>

      {/* Attendance Marking Modal */}
      <Modal
        isOpen={modalOpen}
        setIsOpen={setModalOpen}
        title={`Mark Attendance - ${currentDate}`}
        widthClass="max-w-4xl"
      >
        <div className="p-6 bg-white dark:bg-gray-800">
          {students.length > 0 ? (
            <>
              {/* Quick Actions */}
              <div className="flex flex-wrap gap-3 mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <button
                  onClick={() => {
                    setStudents(prev => prev.map(s => ({ ...s, attendance: true })));
                  }}
                  className="px-4 py-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors duration-200 text-sm font-medium"
                >
                  Mark All Present
                </button>
                <button
                  onClick={() => {
                    setStudents(prev => prev.map(s => ({ ...s, attendance: false })));
                  }}
                  className="px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors duration-200 text-sm font-medium"
                >
                  Mark All Absent
                </button>
                <div className="ml-auto text-sm text-gray-600 dark:text-gray-400">
                  Present: <span className="font-semibold text-green-600 dark:text-green-400">
                    {students.filter(s => s.attendance).length}
                  </span> / {students.length}
                </div>
              </div>

              {/* Students List */}
              <div className="max-h-[60vh] overflow-y-auto mb-6 border border-gray-200 dark:border-gray-600 rounded-lg">
                <table className="w-full border-collapse text-sm">
                  <thead className="sticky top-0 bg-gray-100 dark:bg-gray-700 z-10">
                    <tr className="border-b border-gray-200 dark:border-gray-600">
                      <th className="py-3 px-4 text-left font-semibold text-gray-700 dark:text-gray-300">S.No.</th>
                      <th className="py-3 px-4 text-left font-semibold text-gray-700 dark:text-gray-300">Student Name</th>
                      <th className="py-3 px-4 text-left font-semibold text-gray-700 dark:text-gray-300">Roll No.</th>
                      <th className="py-3 px-4 text-center font-semibold text-gray-700 dark:text-gray-300">Attendance</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800">
                     {students.map((student, ind) => (
                        <tr key={student.studentId} className="border-b border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                            <td className="py-3 px-4 text-gray-700 dark:text-gray-300">{ind + 1}</td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center text-xs font-medium text-gray-600 dark:text-gray-300">
                                  {student.studentName?.charAt(0)?.toUpperCase() || '?'}
                                </div>
                                <span className="font-medium text-gray-900 dark:text-white">{student.studentName}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-gray-700 dark:text-gray-300">{student.rollNo || 'N/A'}</td>
                            <td className="py-3 px-4 text-center">
                              <label className="inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={student.attendance}
                                    onChange={() => toggleAttendance(student.studentId)}
                                    className="sr-only"
                                />
                                <div className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
                                  student.attendance
                                    ? 'bg-green-500'
                                    : 'bg-gray-300 dark:bg-gray-600'
                                }`}>
                                  <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-200 ${
                                    student.attendance ? 'translate-x-6' : 'translate-x-0'
                                  }`}></div>
                                </div>
                                <span className={`ml-3 text-sm font-medium ${
                                  student.attendance
                                    ? 'text-green-600 dark:text-green-400'
                                    : 'text-gray-500 dark:text-gray-400'
                                }`}>
                                  {student.attendance ? 'Present' : 'Absent'}
                                </span>
                              </label>
                            </td>
                        </tr>
                        ))}
                  </tbody>
                </table>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-end gap-3">
                <button
                  onClick={() => setModalOpen(false)}
                  className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                >
                  Cancel
                </button>
                <Button
                  name="Submit Attendance"
                  onClick={handleSubmit}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200"
                />
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <svg className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No Students Found
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                No students found for your assigned class/section, or still loading.
              </p>
            </div>
          )}
        </div>
      </Modal>

     
      {/* Monthly Attendance Overview */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Monthly Attendance Overview
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                View and track student attendance for any month
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <label htmlFor="month-picker" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Select Month:
              </label>
              <input
                id="month-picker"
                type="month"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
          </div>
          {hoverMessage && (
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-lg">
              <p className="text-sm font-mono text-blue-800 dark:text-blue-300">{hoverMessage}</p>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          {students.length > 0 ? (
            dataAvailable ? (
              <table className="w-full table-auto border-collapse text-xs md:text-sm">
                <thead>
                  <tr className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 uppercase text-xs tracking-wider">
                    <th className="px-3 py-3 border border-gray-300 dark:border-gray-600 text-center font-semibold">S.N</th>
                    <th className="px-3 py-3 border border-gray-300 dark:border-gray-600 text-left sticky left-0 bg-gray-100 dark:bg-gray-700 z-20 min-w-[150px] font-semibold">Student</th>
                    {dateLabels.map((dateLabel) => (
                      <th key={`header-${dateLabel}`} className="px-2 py-3 border border-gray-300 dark:border-gray-600 text-center min-w-[40px] font-semibold">
                        {dateLabel}
                      </th>
                    ))}
                    <th className="px-3 py-3 border border-gray-300 dark:border-gray-600 text-center min-w-[80px] font-semibold">Present</th>
                  </tr>
                </thead>
                <tbody className="text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800">
                    {studentRows}
                </tbody>
              </table>
            ) : (
              <div className="text-center py-12">
                <svg className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No Attendance Records
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  No attendance records found for {moment(date + '-01T00:00:00').isValid() ? moment(date + '-01T00:00:00').format("MMMM YYYY") : "the selected month"}.
                </p>
              </div>
            )
          ) : (
            <div className="text-center py-12">
              <svg className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Loading Students
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Loading student list or no students assigned to your class...
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Attendance;


// import React, { useState, useEffect, useRef } from "react";
// import axios from "axios";
// import "tailwindcss/tailwind.css";
// import { useStateContext } from "../contexts/ContextProvider";
// import { toast } from "react-toastify";
// import Modal from "../Dynamic/Modal";
// import Button from "../Dynamic/utils/Button";
// import { getAllStudents } from "../Network/TeacherApi";
// import moment from "moment/moment";

// const Attendance = () => {
//   const authToken = localStorage.getItem("token");
//   const [loading, setLoading] = useState(false);
//   const { currentColor,setIsLoader  } = useStateContext();
//   const [modalOpen, setModalOpen] = useState(false);
//   const [students, setStudents] = useState([]);
//   const [date, setDate] = useState(getFormattedDate(new Date()));
//   const [isEditing, setIsEditing] = useState(true);
//   const [daysInMonth, setDaysInMonth] = useState(getDaysInMonth(new Date()));
//   const [currentDate, setCurrentDate] = useState("");
//   const [studentAttendance, setStudentAttendance] = useState([]);
//   const [studentTotalPresents, setStudentTotalPresents] = useState([]);
//   const [dataAvailable, setDataAvailable] = useState(false);
//   const [hoverMessage, setHoverMessage] = useState(""); // State to store the hover message
//   const isFirstRender = useRef(true);
//   useEffect(() => {
//     if (isFirstRender.current) {
//       if (studentTotalPresents) {
//         setStudentTotalPresents(
//           Array(students.length).fill(studentTotalPresents)
//         );
//       } else {
//         setStudentTotalPresents(Array(students.length).fill(0));
//       }
//       isFirstRender.current = false;
//     }
//   }, []);

//  const user = JSON.parse(localStorage.getItem("user"));
//      const param = {
//             class: user?.classTeacher,
//             section: user?.section
//         }
//         const allStudent = async () => {
//             setIsLoader(true)
//             try {
//                 const response = await getAllStudents(param);
    
//                 if (response?.success) {
//                     setIsLoader(false)
//                     setStudents(response?.students?.data?.reverse());
//                 } else {
//                     toast.error(response?.message);
    
//                 }
//             } catch (error) {
//                 console.log("error", error);
    
//             }
//             finally {
//                 setIsLoader(false)
//             }
//         };
//           useEffect(() => {
//             allStudent();
//         }, []);
//         const toggleAttendance = (studentId) => {
//           setStudents((prevStudents) =>
//             prevStudents.map((student) =>
//               student.id === studentId
//                 ? { ...student, attendance: !student.attendance } // Sirf selected student ka attendance change hoga
//                 : student
//             )
//           );
//         };
        

//   // const toggleAttendance = (studentId) => {
//   //   setStudents((prevStudents) =>
//   //     prevStudents.map((student) =>
//   //       student.id === studentId
//   //         ? { ...student, attendance: !student.attendance }
//   //         : student
//   //     )
//   //   );
//   // };

//   useEffect(() => {
//     setDataAvailable(true);
//     fetchData();
//   }, [date]);

//   const fetchData = async () => {
//     const selectedDate = new Date(date);
//     const year = selectedDate.getFullYear();
//     const month = selectedDate.getMonth() + 1;
//     try {
//       const response = await axios.get(
//         "https://api.digitalvidyasaarthi.in/api/v1/teacher/getAttendance",
//         {
//           params: {
//             year: year,
//             month: month,
//           },
//           withCredentials: true,
//           headers: {
//             Authorization: `Bearer ${authToken}`,
//           },
//         }
//       );

//       if (response.data && response.data.data) {
//         const attendanceData = response.data.data;
//         if (attendanceData.length > 0) {
//           // console.log(attendanceData);
//           const updatedStudentTotalPresents = attendanceData.map(
//             (studentData) => {
//               const studentId = studentData.studentId;
//               const totalAttendance = studentData.attendanceData.reduce(
//                 (total, data) => total + data.present,
//                 0
//               );
             
//               return totalAttendance;
//             }
//           );
//           setStudentAttendance(attendanceData);
//           setStudentTotalPresents(updatedStudentTotalPresents);
//         } else {
//           console.log("No student attendance data found in the response.");
//           setDataAvailable(false);
//         }
//       } else {
//         console.log("No attendance data found in the response.");
//         setDataAvailable(false); 
//       }

//     } catch (error) {
//       console.error("Error while fetching attendance data:", error);
//       setDataAvailable(false); 
//     }
//   };

//   useEffect(() => {
//     setDaysInMonth(getDaysInMonth(new Date(date)));
//   }, [date]);
//   const handleSubmit = async () => {

//     setLoading(true)
//     const today = new Date();
//     const year = today.getFullYear();
//     const month = (today.getMonth() + 1).toString().padStart(2, "0");
//     const day = today.getDate().toString().padStart(2, "0");
//     const formattedDate = `${year}-${month}-${day}`;
//     const studentInfo = students.map((student) => ({
//       studentId: student.id,
//       rollNo: student.rollNo,
//       present: student.attendance,
//       date: formattedDate,
//       className: student.className,
//       section: student.section,
//     }));

//     try {
//       let response = await axios.post(
//         "https://api.digitalvidyasaarthi.in/api/v1/teacher/createAttendance",
//         {
//           attendanceRecords: studentInfo,
//         },
//         {
//           withCredentials: true,
//           headers: {
//             Authorization: `Bearer ${authToken}`,
//           },
//         }
//       ).then((response) => {
//         setStudents((prevStudents) =>
//           prevStudents.map((student) => ({
//             ...student,
//             attendance: false,
//           }))
//         )
//         if (response) {
//           fetchData()
//           setLoading(false)
//           setModalOpen(false)
//         }

//       }).catch((error) => {
//         fetchData();

//         setLoading(false);
//         toast.error(error.response.data.message)
//       })

//     } catch (error) {
//       console.error("Error sending attendance data:", error);

//     }
//   };
//   useEffect(() => {
//     fetchData();
//   }, []);
 
//   function getFormattedDate(date) {
//     const year = date.getFullYear();
//     const month = (date.getMonth() + 1).toString().padStart(2, "0");
//     return `${year}-${month}`;
//   }

//   function getDaysInMonth(date) {
//     return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
//   }

//   useEffect(() => {
//     setCurrentDate(moment(new Date()).format("DD-MMM-YYYY"));
//   }, []);

//   const dateLabels = Array.from({ length: daysInMonth }, (_, day) => {
//     const date = new Date(new Date().setDate(day + 1));
//     const formattedDate = date.getDate().toString().padStart(2, "0");
//     return formattedDate;
//   });

//   const studentRows = students.map((student, index) => {
//     return (
//       <tr key={student.id}>
//         <td className="px-2 py-1 border">{index + 1}</td>
//         <td className="px-2 py-1 border whitespace-nowrap">{student.studentName}</td>
//         {/* Issue */}
//         {dateLabels.map((dateLabel, dateIndex) => {
//           const attendanceData = studentAttendance.find(
//             (data) => data.studentId === student.id
//           );

//           const formattedResponseDate = (responseDate) => {
//             const dateObject = new Date(responseDate);
//             const day = dateObject.getDate(); 
//             return day.toString().padStart(2, "0");
//           };

//           const cellContent = () => {
//             if (attendanceData) {
//               const matchingDateData = attendanceData.attendanceData.find(
//                 (data) =>
//                   formattedResponseDate(data.date) === dateLabel.toString()
//               );

//               if (matchingDateData) {
//                 const inputDate = new Date(matchingDateData.date);
//                 const year = inputDate.getFullYear();
//                 const month = (inputDate.getMonth() + 1)
//                   .toString()
//                   .padStart(2, "0");
//                 const day = inputDate.getDate().toString().padStart(2, "0");
//                 const formatDate = `${day}-${month}-${year}`;

//                 return (
//                   <td
//                     key={dateIndex}
//                     className="px-2 py-1  border text-center"
//                     onMouseEnter={() =>
//                       handleMouseEnter(student.name, formatDate, dateLabel)
//                     }
//                   >
//                     <span
//                       className={
//                         matchingDateData.present
//                           ? "text-green-600" 
//                           : "text-red-600"
//                       }
//                     >
//                       {matchingDateData.present ? "✅" : "❌"}
//                     </span>
//                   </td>
//                 );
//               } else {
//                 return (
//                   <td key={dateIndex} className="px-2 py-1 border text-center">

//                   </td>
//                 ); // Render an empty cell if no data is available for the specific date label
//               }
//             }
//           };

//           return cellContent();
//         })}
//         <td className="px-2 py-1 border">{studentTotalPresents[index]}</td>{" "}
//         {/* Issue */}
//       </tr>
//     );
//   });

//   const handleMouseEnter = (studentName, date, dateLabel) => {
//     const message = `Student Name: ${studentName}, Date: ${date} `;
//     setHoverMessage(message); // Update the state with the message
//     document.body.style.cursor = "pointer";
//   };

//   const handleMouseLeave = () => {
//     setHoverMessage("");
//   };

//   return (
//     <div className="px-5 ">
//       <h5 className="text-xl font-bold mb-4 uppercase text-center  hover-text"
//         style={{ color: currentColor }}
//       >
//         Student Attendance
//       </h5>

//       <Button name="Mark Attendance" onClick={() => setModalOpen(true)} />
//       <Modal
//         isOpen={modalOpen}
//         setIsOpen={setModalOpen}
//         title={`Mark Attendance for ${currentDate}`}
//       >
//         <div className="bg-gray-50 p-2">

//           <table className="w-full border-collapse">
//             <thead>
//               <tr className="border-b">
//                 <th className="py-1 px-4 text-left">S No.</th>
//                 <th className="py-1 px-4 text-left">Student</th>
//                 <th className="py-1 px-4 text-left">Roll No.</th>
//                 <th className="py-1 px-4 text-left">Present</th>
//               </tr>
//             </thead>
//             <tbody>
//               {students.map((student,ind) => (
//                 <tr key={student.id} className="border-b">

//                   <td className="py-1 px-4 ">{ind+1}</td>
//                   <td className="py-1 px-4">{student.studentName}</td>
//                   <td className="py-1 px-4">{student.rollNo}</td>
//                   <td className="py-1 px-4">
//                     <input
//                       type="checkbox"
//                       checked={student.attendance}
//                       onChange={() => toggleAttendance(student.id)}
//                       className="form-checkbox h-5 w-5 text-blue-500"
//                     />
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//           <div className="mt-4 flex flex-col md:flex-row justify-center gap-2">
//             <Button loading={loading} name="Submit" onClick={handleSubmit} width="full" />
//             <Button name="Cancel" onClick={() => setModalOpen(false)}  width="full" />
//           </div>
//         </div>
//       </Modal>

//       <div className="grid mx-auto mt-1 overflow-hidden">
//         <div className="mb-4">
//           <label className="mr-2">Month:</label>
//           <input
//             type="month"
//             value={date}
//             onChange={(e) => setDate(e.target.value)}
//             disabled={!isEditing}
//             className="rounded p-2 border border-gray-300"
//           />
//           {hoverMessage && (
//             <div className="mt-4">
//               <p>{hoverMessage}</p>
//             </div>
//           )}
//         </div>
//         <div className="overflow-x-auto w-full flex justify-center">
//           <div
//             className="w-full overflow-scroll"
//             onMouseLeave={handleMouseLeave}
//           >
//             {dataAvailable ? (
//               <table className="table-auto">
//                 <thead>
//                   <tr className="bg-cyan-700 text-white">
//                     <th className="px-2 py-1  border ">S.N</th>
//                     <th className="px-2 py-1  border ">Student</th>
//                     {dateLabels.map((dateLabel, dateIndex) => (
//                       <th key={dateIndex} className="px-2 py-1  border ">
//                         {dateLabel}
//                       </th>
//                     ))}
//                     <th className="px-2 py-1  border ">Presents</th>
//                   </tr>
//                 </thead>
//                 <tbody>{studentRows}</tbody>
//               </table>
//             ) : (
//               <h1>No Records found for the {date}.</h1>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Attendance;

