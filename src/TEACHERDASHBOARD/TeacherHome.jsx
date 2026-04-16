import React, { useEffect, useState } from "react";
import { useStateContext } from "../contexts/ContextProvider";
import { useNavigate } from "react-router-dom";
import Calendar from "../pages/Calendar";
import axios from "axios";
import StudentApexChart from "../CHART/StudentApexChart";
import TeacherNotice from "./TeacherNotice";
import StudentBirthdays from "./StudentBirthdays";

import Welcome from "../Dynamic/Welcome";
import AttendanceCart from "./DashBoard/AttendenceCart";
import Mobile from "./Mobile/Index";


const TeacherHome = () => {
  const navigate = useNavigate();
  const authToken = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));
  const { teacherRoleData, currentColor } = useStateContext();
  const [studentCount, setStudentCount] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dashboardStats, setDashboardStats] = useState({
    todaysClasses: 0,
    pendingAssignments: 0,
    averageAttendance: 0,
    totalStudents: 0,
    completedExams: 0,
    upcomingExams: 0
  });

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user?.classTeacher || !user?.section) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // Fetch students for this teacher's class
        const studentsResponse = await axios.get(
          `https://api.digitalvidyasaarthi.in/api/v1/adminRoute/students?className=${user.classTeacher}&section=${user.section}`,
          {
            withCredentials: true,
            headers: { Authorization: `Bearer ${authToken}` }
          }
        );

        if (studentsResponse.data?.success) {
          const students = studentsResponse.data.students?.data || [];
          setStudentCount(students);

          // Fetch attendance data for average calculation
          const currentDate = new Date();
          const attendanceResponse = await axios.get(
            `https://api.digitalvidyasaarthi.in/api/v1/teacher/getAttendance?year=${currentDate.getFullYear()}&month=${currentDate.getMonth() + 1}`,
            {
              withCredentials: true,
              headers: { Authorization: `Bearer ${authToken}` }
            }
          );

          let averageAttendance = 0;
          if (attendanceResponse.data?.message && attendanceResponse.data?.data) {
            const attendanceData = attendanceResponse.data.data;
            const totalRecords = attendanceData.length;
            const presentRecords = attendanceData.filter(record =>
              record.attendanceData?.some(day => day.present)
            ).length;
            averageAttendance = totalRecords > 0 ? Math.round((presentRecords / totalRecords) * 100) : 0;
          }

          // Fetch exams data
          const examsResponse = await axios.get(
            `https://api.digitalvidyasaarthi.in/api/v1/exam/exams?className=${user.classTeacher}&section=${user.section}`,
            {
              withCredentials: true,
              headers: { Authorization: `Bearer ${authToken}` }
            }
          );

          let upcomingExams = 0;
          let completedExams = 0;
          if (examsResponse.data?.exams) {
            const now = new Date();
            examsResponse.data.exams.forEach(exam => {
              const examDate = new Date(exam.startDate);
              if (examDate > now) {
                upcomingExams++;
              } else {
                completedExams++;
              }
            });
          }

          // Fetch assignments (if API exists)
          let pendingAssignments = 0;
          try {
            const assignmentsResponse = await axios.get(
              `https://api.digitalvidyasaarthi.in/api/v1/teacher/assignments?className=${user.classTeacher}&section=${user.section}`,
              {
                withCredentials: true,
                headers: { Authorization: `Bearer ${authToken}` }
              }
            );
            if (assignmentsResponse.data?.assignments) {
              pendingAssignments = assignmentsResponse.data.assignments.filter(
                assignment => new Date(assignment.dueDate) > new Date()
              ).length;
            }
          } catch (error) {
            console.log("Assignments API not available, using default value");
          }

          // Get today's classes from timetable
          const todaysClasses = 6; // Default value, can be made dynamic based on timetable

          setDashboardStats({
            todaysClasses,
            pendingAssignments,
            averageAttendance,
            totalStudents: students.length,
            completedExams,
            upcomingExams
          });
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [authToken, user?.classTeacher, user?.section]);

  // useEffect(() => {
  //   axios
  //     .get(
  //       "https://api.digitalvidyasaarthi.in/api/v1/adminRoute/getAllParents",
  //       {
  //         withCredentials: true,
  //         headers: {
  //           Authorization: `Bearer ${authToken}`,
  //         },
  //       }
  //     )
  //     .then((response) => {
  //       setParentCount(response.data.allParent.length);
  //     })
  //     .catch((error) => {
  //       console.error("Error fetching data:", error);
  //     });
  // }, []);

  // useEffect(() => {}, [teacherCount, parentCount]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(
          "https://api.digitalvidyasaarthi.in/api/v1/adminRoute/students",
          {
            withCredentials: true,
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }
        );

        if (Array.isArray(response.data.allStudent)) {
          setStudentCount(response.data.allStudent);
        } else {
          console.error("Data format is not as expected:", response.data);
        }
      } catch (error) {
        console.error("Error fetching student data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [authToken]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
      }
    };
    const handlePopstate = (event) => {
      event.preventDefault();
      window.history.pushState(null, null, window.location.pathname);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("popstate", handlePopstate);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("popstate", handlePopstate);
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="flex flex-col items-center space-y-4">
          <div
            className="animate-spin rounded-full h-16 w-16 border-4 border-t-transparent"
            style={{ borderColor: currentColor, borderTopColor: 'transparent' }}
          ></div>
          <p className="text-gray-600 dark:text-gray-400 font-medium">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Mobile View */}
      <div className="sm:block md:hidden">
        <Mobile />
      </div>

      {/* Desktop View */}
      <div className="hidden md:block min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6 lg:p-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-800 dark:to-purple-800 rounded-2xl p-6 sm:p-8 text-white shadow-xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
              <div className="mb-4 sm:mb-0">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2">
                  Welcome Back, Teacher!
                </h1>
                <p className="text-blue-100 text-sm sm:text-base">
                  Here's what's happening in your classroom today
                </p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
                <p className="text-sm text-blue-100">Total Students</p>
                <p className="text-2xl font-bold">{studentCount.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Welcome Card */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 h-full">
              <Welcome teacherRoleData={teacherRoleData} />
            </div>
          </div>

          {/* Charts Section */}
          <div className="lg:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
              {/* Student Distribution Chart */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
                <StudentApexChart />
              </div>

              {/* Attendance Chart */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
                <AttendanceCart />
              </div>
            </div>
          </div>
        </div>

        {/* Notice and Birthdays Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Student Birthdays */}
          <div className="lg:col-span-1">
            <StudentBirthdays />
          </div>

          {/* Notice Section */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
            <TeacherNotice />
          </div>
        </div>

        {/* Calendar Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden mb-8">
          <Calendar />
        </div>

        {/* Quick Actions Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            {
              title: "Take Attendance",
              description: "Mark today's attendance",
              icon: "📋",
              color: "from-green-500 to-emerald-600",
              action: "/teacher/attendance"
            },
            {
              title: "Create Assignment",
              description: "Add new homework",
              icon: "📝",
              color: "from-blue-500 to-cyan-600",
              action: "/teacher/assignments"
            },
            {
              title: "View Students",
              description: "Manage student records",
              icon: "👥",
              color: "from-purple-500 to-violet-600",
              action: "/teacher/mystudents"
            },
            {
              title: "Schedule Exam",
              description: "Create new exam",
              icon: "📊",
              color: "from-orange-500 to-red-600",
              action: "/teacher/exams"
            }
          ].map((item, index) => (
            <div
              key={index}
              onClick={() => navigate(item.action)}
              className={`bg-gradient-to-br ${item.color} rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 cursor-pointer group`}
            >
              <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-200">{item.icon}</div>
              <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
              <p className="text-sm opacity-90">{item.description}</p>
              <div className="mt-4 flex items-center text-sm opacity-75 group-hover:opacity-100 transition-opacity">
                <span>Click to access</span>
                <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          ))}
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: "Today's Classes",
              value: loading ? "..." : dashboardStats.todaysClasses.toString(),
              change: `${user?.classTeacher || 'Class'} - ${user?.section || 'Section'}`,
              icon: "🏫",
              color: "text-blue-600"
            },
            {
              title: "Total Students",
              value: loading ? "..." : dashboardStats.totalStudents.toString(),
              change: `In your class`,
              icon: "👥",
              color: "text-purple-600"
            },
            {
              title: "Pending Assignments",
              value: loading ? "..." : dashboardStats.pendingAssignments.toString(),
              change: "Due this week",
              icon: "📚",
              color: "text-orange-600"
            },
            {
              title: "Average Attendance",
              value: loading ? "..." : `${dashboardStats.averageAttendance}%`,
              change: "This month",
              icon: "📈",
              color: "text-green-600"
            }
          ].map((stat, index) => (
            <div
              key={index}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="text-2xl">{stat.icon}</div>
                <div className={`text-2xl font-bold ${stat.color}`}>
                  {stat.value}
                </div>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                {stat.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {stat.change}
              </p>
            </div>
          ))}
        </div>

        {/* AI Features Hub Card */}
        <div className="mt-8">
          <div
            onClick={() => navigate('/teacher/ai-features')}
            className="bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 rounded-2xl shadow-xl p-8 cursor-pointer hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-purple-200 dark:border-purple-800"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <span className="text-3xl">🤖</span>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white mb-2">
                    AI Teaching Assistant Hub
                  </h3>
                  <p className="text-purple-100 text-lg">
                    Unlock the power of AI with 6 revolutionary teaching tools
                  </p>
                </div>
              </div>

              <div className="hidden md:flex items-center space-x-4">
                <div className="text-right">
                  <div className="flex items-center space-x-2 text-white/90 mb-2">
                    <span className="text-sm">✨ Smart Grading</span>
                    <span className="text-sm">📊 Analytics</span>
                    <span className="text-sm">📱 Communication</span>
                  </div>
                  <div className="flex items-center space-x-2 text-white/90">
                    <span className="text-sm">📋 Lesson Planning</span>
                    <span className="text-sm">📈 Student Tracking</span>
                    <span className="text-sm">🎯 AI Assistant</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2 text-white/90">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  <span className="text-sm">100% Free & Private</span>
                </div>
                <div className="flex items-center space-x-2 text-white/90">
                  <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span>
                  <span className="text-sm">60% Time Savings</span>
                </div>
                <div className="flex items-center space-x-2 text-white/90">
                  <span className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></span>
                  <span className="text-sm">AI-Powered Insights</span>
                </div>
              </div>

              <button className="bg-white/20 hover:bg-white/30 text-white px-6 py-2 rounded-lg font-medium transition-all duration-200 backdrop-blur-sm">
                Explore AI Features →
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TeacherHome;
