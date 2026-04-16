import React from "react";
import { useStateContext } from "../contexts/ContextProvider";

const AboutTeacher = () => {
    // const { currentColor, teacherRoleData } = useStateContext();
  const teacherRoleData = JSON.parse(localStorage.getItem("user"));
  const authToken = localStorage.getItem("token");

    function formattedDate(val) {
        const inputDate = new Date(val);
        const day = String(inputDate.getUTCDate()).padStart(2, "0");
        const month = String(inputDate.getUTCMonth() + 1).padStart(2, "0");
        const year = String(inputDate.getUTCFullYear()).slice(2);
        return `${day}/${month}/${year}`;
    }


  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Teacher Profile
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            View your complete profile information
          </p>
        </div>

        {/* Profile Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-200 dark:border-gray-700">
          {/* Header Section with Gradient */}
          <div className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 p-8 text-white">
            <div className="absolute inset-0 bg-black opacity-10"></div>
            <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6">
              {/* Profile Image */}
              <div className="relative">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg">
                  {teacherRoleData?.image && teacherRoleData?.image?.url ? (
                    <img
                      className="w-full h-full object-cover"
                      src={teacherRoleData?.image?.url}
                      alt="Teacher Profile"
                    />
                  ) : (
                    <div className="flex items-center justify-center w-full h-full bg-gradient-to-br from-gray-300 to-gray-400 text-gray-600">
                      <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 rounded-full border-4 border-white flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>

              {/* Basic Info */}
              <div className="text-center sm:text-left flex-1">
                <h2 className="text-3xl font-bold mb-2">{teacherRoleData.fullName}</h2>
                <div className="flex flex-wrap gap-3 justify-center sm:justify-start mb-4">
                  <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-medium backdrop-blur-sm">
                    👨‍🏫 {teacherRoleData.subject}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium backdrop-blur-sm ${
                    teacherRoleData.status === 'Active'
                      ? 'bg-green-500/20 text-green-100'
                      : 'bg-red-500/20 text-red-100'
                  }`}>
                    {teacherRoleData.status === 'Active' ? '✅' : '❌'} {teacherRoleData.status}
                  </span>
                </div>
                <div className="space-y-2">
                  <p className="flex items-center justify-center sm:justify-start gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <a href={`tel:+91${teacherRoleData.contact}`} className="hover:text-gray-200 transition-colors">
                      +91 {teacherRoleData.contact}
                    </a>
                  </p>
                  <p className="flex items-center justify-center sm:justify-start gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="text-sm">{teacherRoleData.address}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Information Grid */}
          <div className="p-8">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
              Professional Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Personal Information */}
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Personal Information
                </h4>

                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Employee ID:</span>
                    <span className="text-gray-900 dark:text-white font-semibold">{teacherRoleData.employeeId}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Email:</span>
                    <a
                      href={`mailto:${teacherRoleData.email}`}
                      className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                    >
                      {teacherRoleData.email}
                    </a>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Gender:</span>
                    <span className="text-gray-900 dark:text-white font-semibold">
                      {teacherRoleData.gender === 'Male' ? '👨' : '👩'} {teacherRoleData.gender}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Date of Birth:</span>
                    <span className="text-gray-900 dark:text-white font-semibold">
                      🎂 {formattedDate(teacherRoleData.dateOfBirth)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Professional Information */}
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  Professional Information
                </h4>

                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Qualification:</span>
                    <span className="text-gray-900 dark:text-white font-semibold">
                      🎓 {teacherRoleData.qualification}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Subject:</span>
                    <span className="text-gray-900 dark:text-white font-semibold">
                      📚 {teacherRoleData.subject}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Class Teacher:</span>
                    <span className="text-gray-900 dark:text-white font-semibold">
                      🏫 {teacherRoleData.classTeacher}-{teacherRoleData.section}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Experience:</span>
                    <span className="text-gray-900 dark:text-white font-semibold">
                      ⏱️ {teacherRoleData.experience} years
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Salary Information */}
            <div className="mt-8">
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-6 border border-green-200 dark:border-green-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full">
                      <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Monthly Salary</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Current compensation</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      ₹{teacherRoleData.salary?.toLocaleString() || 'N/A'}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">per month</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutTeacher;

