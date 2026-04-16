import React, { useState, useEffect, useCallback } from 'react';
import { useStateContext } from '../contexts/ContextProvider';
import { FaBirthdayCake, FaGift, FaCalendarAlt } from 'react-icons/fa';
import axios from 'axios';
import { API_CONFIG } from '../config/apiConfig';

const StudentBirthdays = () => {
  const { currentColor } = useStateContext();
  const [birthdays, setBirthdays] = useState([]);
  const [loading, setLoading] = useState(false);
  const user = JSON.parse(localStorage.getItem("user"));

  const fetchStudentBirthdays = useCallback(async () => {
    if (!user?.classTeacher || !user?.section) return;

    setLoading(true);
    try {
      const authToken = localStorage.getItem("token");
      const response = await axios.get(
        `${API_CONFIG.API_URL}/adminRoute/students?className=${user.classTeacher}&section=${user.section}`,
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      if (response.data?.success && response.data.students?.data) {
        const students = response.data.students.data;
        const today = new Date();
        const upcomingBirthdays = [];

        students.forEach(student => {
          if (student.dateOfBirth) {
            const birthDate = new Date(student.dateOfBirth);
            const thisYearBirthday = new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate());

            // If birthday has passed this year, check next year
            if (thisYearBirthday < today) {
              thisYearBirthday.setFullYear(today.getFullYear() + 1);
            }

            const daysUntil = Math.ceil((thisYearBirthday - today) / (1000 * 60 * 60 * 24));

            // Show birthdays within next 30 days
            if (daysUntil <= 30) {
              const age = today.getFullYear() - birthDate.getFullYear();

              upcomingBirthdays.push({
                id: student._id,
                name: student.fullName,
                date: thisYearBirthday.toISOString().split('T')[0],
                age: age,
                class: student.className,
                section: student.section,
                avatar: student.image || `https://ui-avatars.com/api/?name=${student.fullName}&background=random&color=fff&size=40`,
                isToday: daysUntil === 0,
                daysUntil: daysUntil,
                rollNumber: student.rollNumber
              });
            }
          }
        });

        // Sort by days until birthday
        upcomingBirthdays.sort((a, b) => a.daysUntil - b.daysUntil);
        setBirthdays(upcomingBirthdays);
      }
    } catch (error) {
      console.error('Error fetching student birthdays:', error);
      setBirthdays([]);
    } finally {
      setLoading(false);
    }
  }, [user?.classTeacher, user?.section]);

  // Fetch real student birthday data
  useEffect(() => {
    fetchStudentBirthdays();
  }, [fetchStudentBirthdays]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const sendBirthdayWish = (student) => {
    alert(`Birthday wish sent to ${student.name}! 🎉`);
  };

  const todaysBirthdays = birthdays.filter(b => b.isToday);
  const upcomingBirthdays = birthdays.filter(b => !b.isToday && b.daysUntil <= 7);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700 h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
            🎂 Student Birthdays
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Celebrate your students' special days
          </p>
        </div>
        <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-rose-600 rounded-full flex items-center justify-center">
          <FaBirthdayCake className="text-white text-sm" />
        </div>
      </div>

      {/* Today's Birthdays */}
      {todaysBirthdays.length > 0 && (
        <div className="mb-6">
          <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
            🎉 Today's Birthdays
          </h4>
          <div className="space-y-3">
            {todaysBirthdays.map((student) => (
              <div
                key={student.id}
                className="bg-gradient-to-r from-pink-50 to-rose-50 dark:from-pink-900/20 dark:to-rose-900/20 rounded-lg p-4 border-l-4 border-pink-500"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <img
                      src={student.avatar}
                      alt={student.name}
                      className="w-12 h-12 rounded-full border-2 border-pink-300"
                    />
                    <div>
                      <h5 className="font-semibold text-gray-900 dark:text-white">
                        {student.name}
                      </h5>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Turning {student.age} today! 🎈
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500">
                        Class {student.class} - Section {student.section}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => sendBirthdayWish(student)}
                      className="bg-pink-600 hover:bg-pink-700 text-white px-3 py-1 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1"
                    >
                      <FaGift className="text-xs" />
                      <span>Send Wish</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Birthdays */}
      <div>
        <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
          📅 This Week
        </h4>
        
        {upcomingBirthdays.length > 0 ? (
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {upcomingBirthdays.map((student) => (
              <div
                key={student.id}
                className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <img
                      src={student.avatar}
                      alt={student.name}
                      className="w-10 h-10 rounded-full border border-gray-300 dark:border-gray-600"
                    />
                    <div>
                      <h5 className="font-medium text-gray-900 dark:text-white text-sm">
                        {student.name}
                      </h5>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Class {student.class} - Section {student.section}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {formatDate(student.date)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {student.daysUntil === 1 ? 'Tomorrow' : `In ${student.daysUntil} days`}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-3">
              <FaCalendarAlt className="text-gray-400 dark:text-gray-500 text-xl" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              No upcoming birthdays this week
            </p>
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-pink-600 dark:text-pink-400">
              {todaysBirthdays.length}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400">Today</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {upcomingBirthdays.length}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400">This Week</p>
          </div>
        </div>
      </div>

      {/* Birthday Reminder */}
      {todaysBirthdays.length === 0 && upcomingBirthdays.length === 0 && (
        <div className="mt-6 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
          <div className="text-center">
            <span className="text-3xl mb-2 block">🎂</span>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">
              No Birthdays This Week
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Check back later for upcoming celebrations!
            </p>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
          🎈 Making every student feel special on their birthday
        </p>
      </div>
    </div>
  );
};

export default StudentBirthdays;
