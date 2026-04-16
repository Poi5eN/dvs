import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { useStateContext } from "../contexts/ContextProvider";
import { Button } from "@mui/material";
import PageHeaderWithBreadcrumb from "../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../Dynamic/BreadcrumbList";



const Lectures = () => {
  const authToken = localStorage.getItem("token");
  const { currentColor } = useStateContext();
  const [timetable, setTimetable] = useState([
    ["", "", "", "", "", "", "", ""], // Monday
    ["", "", "", "", "", "", "", ""], // Tuesday
    ["", "", "", "", "", "", "", ""], // Wednesday
    ["", "", "", "", "", "", "", ""], // Thursday
    ["", "", "", "", "", "", "", ""], // Friday
    ["", "", "", "", "", "", "", ""], // Saturday
  ]);

  const [teacherid, setTeacherId] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [dependency, setDependency] = useState(false);

  const handleCellChange = (dayIndex, periodIndex, value) => {
    const updatedTimetable = [...timetable];
    updatedTimetable[dayIndex][periodIndex] = value;
    setTimetable(updatedTimetable);
  };

  const data = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    const fetchTimetable = async () => {
      try {
        const response = await axios.get(
          `https://api.digitalvidyasaarthi.in/api/v1/timeTable/getClassTimeTable?className=${data.classTeacher}§ion=${data.section}`,
          {
            withCredentials: true,
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }
        );

        if (response.data.timeTable && response.data.timeTable.length > 0) {
          const timetableId = response.data.timeTable[0]._id;
          console.log("Timetable ID:", timetableId);
          setTeacherId(timetableId);

          const fetchedTimetable = response.data.timeTable[0];
          const updatedTimetable = [];
          const daysOfWeek = [
            "monday",
            "tuesday",
            "wednesday",
            "thursday",
            "friday",
            "saturday",
          ];
          const periods = [
            "period1",
            "period2",
            "period3",
            "period4",
            "period5",
            "period6",
            "period7",
            "period8",
          ];

          daysOfWeek.forEach((day) => {
            const daySchedule = [];
            periods.forEach((period) => {
              daySchedule.push(fetchedTimetable[day][period]);
            });
            updatedTimetable.push(daySchedule);
          });

          setTimetable(updatedTimetable);
          console.log("Updated Timetable", updatedTimetable);
        } else {
          console.log("timeTable is empty or undefined.");
          setTimetable([
            ["", "", "", "", "", "", "", ""],
            ["", "", "", "", "", "", "", ""],
            ["", "", "", "", "", "", "", ""],
            ["", "", "", "", "", "", "", ""],
            ["", "", "", "", "", "", "", ""],
            ["", "", "", "", "", "", "", ""],
          ]);
        }
      } catch (err) {
        console.log(err.message);
        console.log("Error fetching timetable");
      }
    };

    fetchTimetable();
  }, [dependency, data.classTeacher, data.section]);

  const handleSubmit = async () => {
    const daysOfWeek = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    const formattedTimetable = daysOfWeek.reduce((result, day, dayIndex) => {
      result[day.toLowerCase()] = {
        period1: timetable[dayIndex][0],
        period2: timetable[dayIndex][1],
        period3: timetable[dayIndex][2],
        period4: timetable[dayIndex][3],
        period5: timetable[dayIndex][4],
        period6: timetable[dayIndex][5],
        period7: timetable[dayIndex][6],
        period8: timetable[dayIndex][7],
      };
      return result;
    }, {});

    console.log(formattedTimetable);

    try {
      await axios.post(
        "https://api.digitalvidyasaarthi.in/api/v1/timeTable/createClassTimeTable",
        formattedTimetable,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );
      console.log("Timetable submitted:", formattedTimetable);
      setIsEditing(false);
    } catch (error) {
      console.error("Error posting timetable data:", error);
    }

    setDependency(!dependency);
  };

  const handleDelete = async () => {
    const timetableId = teacherid;
    console.log(timetableId);
    try {
      await axios.delete(
        `https://api.digitalvidyasaarthi.in/api/v1/timeTable/deleteClassTimeTable/${timetableId}`,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );
      console.log("Timetable deleted successfully");
      toast("Deleted!");
      setTimetable([
        ["", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", ""],
      ]);
      setDependency(!dependency);
    } catch (error) {
      console.error("Error deleting timetable:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6">
      {/* Header Section */}
      <div className="mb-6">
        <PageHeaderWithBreadcrumb
          breadcrumbItems={BreadcrumbList.teacherDashboard}
          title="Class Timetable"
        />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Class</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{data?.classTeacher || 'N/A'}</p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
              <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Section</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{data?.section || 'N/A'}</p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full">
              <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Periods</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">8</p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
              <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Working Days</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">6</p>
            </div>
            <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full">
              <svg className="w-6 h-6 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Timetable Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Weekly Timetable
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {isEditing ? 'Edit your class schedule' : 'View your weekly class schedule'}
              </p>
            </div>
            <div className="flex gap-3">
              {isEditing ? (
                <>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    className="px-6 py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg"
                  >
                    Save Timetable
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg"
                  >
                    Edit Timetable
                  </button>
                  <button
                    onClick={handleDelete}
                    className="px-4 py-2 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg"
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                <th className="border border-blue-500 dark:border-blue-400 px-4 py-3 text-left font-semibold">Day</th>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(period => (
                  <th key={period} className="border border-blue-500 dark:border-blue-400 px-4 py-3 text-center font-semibold whitespace-nowrap">
                    Period {period}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800">
              {timetable.map((day, dayIndex) => {
                const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
                const dayColors = [
                  "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300",
                  "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300",
                  "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300",
                  "bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300",
                  "bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300",
                  "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300"
                ];

                return (
                  <tr key={dayIndex} className="border-b border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                    <td className={`px-4 py-3 font-semibold border-r border-gray-200 dark:border-gray-600 ${dayColors[dayIndex]}`}>
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full bg-current opacity-60"></div>
                        <span>{dayNames[dayIndex]}</span>
                      </div>
                    </td>
                    {day.map((subject, periodIndex) => (
                      <td key={periodIndex} className="px-3 py-3 border-r border-gray-200 dark:border-gray-600 text-center">
                        {isEditing ? (
                          <input
                            type="text"
                            value={subject}
                            onChange={(e) =>
                              handleCellChange(dayIndex, periodIndex, e.target.value)
                            }
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                            placeholder="Subject"
                          />
                        ) : (
                          <div className="min-h-[2.5rem] flex items-center justify-center">
                            {subject ? (
                              <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-md text-sm font-medium">
                                {subject}
                              </span>
                            ) : (
                              <span className="text-gray-400 dark:text-gray-500 text-sm">-</span>
                            )}
                          </div>
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Lectures;

