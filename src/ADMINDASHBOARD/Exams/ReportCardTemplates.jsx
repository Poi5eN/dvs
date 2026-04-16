import React from 'react';

// Modern Template - Clean and contemporary design
export const ModernTemplate = ({ studentData, user, session }) => {
  if (!studentData || !studentData.subjects) {
    return <p>No data available for this report card.</p>;
  }

  const termKeys = new Set();
  studentData?.subjects?.forEach((subject) => {
    Object.keys(subject).forEach((key) => {
      if (
        key !== "name" &&
        key !== "overallPercentage" &&
        key !== "overallGrade"
      )
        termKeys.add(key);
    });
  });
  const terms = Array.from(termKeys);

  const assessmentMap = new Map();
  studentData?.subjects?.forEach((subject) => {
    terms.forEach((term) => {
      if (subject[term]) {
        const assessments = new Set(
          Object.keys(subject[term]).filter(
            (key) =>
              key !== "total" &&
              key !== "grade" &&
              key !== "percentage" &&
              key !== "totalPossibleMarks"
          )
        );
        assessmentMap.set(term, assessments);
      }
    });
  });

  return (
    <div className="flex justify-center items-center p-4">
      <div className="w-[210mm] h-[297mm] mx-auto bg-white shadow-2xl">
        {/* Modern Header with Gradient */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-lg">
          <div className="flex items-center justify-between">
            <div className="h-20 w-20">
              <img
                src={user?.logoImage?.url || "https://logowik.com/content/uploads/images/cbse-central-board-of-secondary-education-colored7663.jpg"}
                alt="School Logo"
                className="w-full h-full object-contain bg-white rounded-full p-2"
              />
            </div>
            <div className="text-center flex-1">
              <h1 className="text-3xl font-bold">{user?.schoolName}</h1>
              <p className="text-blue-100 mt-1">{user?.address}</p>
              <div className="bg-white/20 rounded-full px-4 py-1 mt-2 inline-block">
                <span className="text-sm font-medium">Academic Report Card</span>
              </div>
            </div>
            <div className="text-right text-sm">
              <div className="bg-white/20 rounded-lg p-2">
                <p>Session: {session?.sessionName}</p>
                <p>School Code: {user?.schoolCode || "#####"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Student Information Card */}
        <div className="p-6 bg-gray-50">
          <div className="bg-white rounded-lg p-4 shadow-md">
            <h2 className="text-xl font-bold text-gray-800 mb-3 border-b-2 border-blue-500 pb-2">
              Student Information
            </h2>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-semibold text-gray-600">Name:</span>
                <p className="text-gray-800 font-medium">{studentData.studentName}</p>
              </div>
              <div>
                <span className="font-semibold text-gray-600">Class:</span>
                <p className="text-gray-800 font-medium">{studentData.class} - {studentData.section}</p>
              </div>
              <div>
                <span className="font-semibold text-gray-600">Roll No:</span>
                <p className="text-gray-800 font-medium">{studentData.rollNo}</p>
              </div>
              <div>
                <span className="font-semibold text-gray-600">Admission No:</span>
                <p className="text-gray-800 font-medium">{studentData.admissionNumber}</p>
              </div>
              <div>
                <span className="font-semibold text-gray-600">Father's Name:</span>
                <p className="text-gray-800 font-medium">{studentData.fatherName}</p>
              </div>
              <div>
                <span className="font-semibold text-gray-600">Mother's Name:</span>
                <p className="text-gray-800 font-medium">{studentData.motherName}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Academic Performance */}
        <div className="px-6 pb-4">
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="bg-gradient-to-r from-green-500 to-blue-500 text-white p-3">
              <h3 className="text-lg font-bold">Academic Performance</h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-gray-300 p-2 text-left font-semibold">Subject</th>
                    {terms.map((term) => (
                      <th
                        key={term}
                        colSpan={(assessmentMap.get(term)?.size || 0) + 2}
                        className="border border-gray-300 p-2 text-center bg-blue-50 font-semibold"
                      >
                        {term.toUpperCase().replace(/term/i, "TERM ")}
                      </th>
                    ))}
                    <th className="border border-gray-300 p-2 text-center bg-green-50 font-semibold">
                      Final Grade
                    </th>
                  </tr>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-300 p-2"></th>
                    {terms.map((term) => (
                      <React.Fragment key={term}>
                        {Array.from(assessmentMap.get(term) || []).map((header) => (
                          <th key={header} className="border border-gray-300 p-1 text-xs">
                            {header.toUpperCase()}
                          </th>
                        ))}
                        <th className="border border-gray-300 p-1 text-xs bg-yellow-50">Total</th>
                        <th className="border border-gray-300 p-1 text-xs bg-yellow-50">Grade</th>
                      </React.Fragment>
                    ))}
                    <th className="border border-gray-300 p-1 text-xs bg-green-100">Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {studentData?.subjects?.map((subject, idx) => (
                    <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="border border-gray-300 p-2 font-medium text-gray-800">
                        {subject.name}
                      </td>
                      {terms.map((term) => (
                        <React.Fragment key={term}>
                          {Array.from(assessmentMap.get(term) || []).map((header) => (
                            <td key={header} className="border border-gray-300 p-1 text-center">
                              {subject[term]?.[header]?.marksObtained ?? "--"}
                            </td>
                          ))}
                          <td className="border border-gray-300 p-1 text-center font-medium bg-yellow-50">
                            {subject[term]?.total ?? "--"}
                          </td>
                          <td className="border border-gray-300 p-1 text-center font-bold text-blue-600">
                            {subject[term]?.grade ?? "--"}
                          </td>
                        </React.Fragment>
                      ))}
                      <td className="border border-gray-300 p-1 text-center font-bold text-green-600 bg-green-50">
                        {subject.overallGrade || subject[terms[terms.length - 1]]?.grade || "--"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Co-Scholastic Activities */}
        {studentData?.coScholastic && studentData.coScholastic.length > 0 && (
          <div className="px-6 pb-4">
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-3">
                <h3 className="text-lg font-bold">Co-Scholastic Activities</h3>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-purple-50">
                      <th className="border border-gray-300 p-2 text-left">Term</th>
                      <th className="border border-gray-300 p-2">Work Education</th>
                      <th className="border border-gray-300 p-2">Art Education</th>
                      <th className="border border-gray-300 p-2">Physical Education</th>
                      <th className="border border-gray-300 p-2">Discipline</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentData.coScholastic.map((row, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-purple-25"}>
                        <td className="border border-gray-300 p-2 font-medium">{row.term}</td>
                        <td className="border border-gray-300 p-2 text-center">{row.workEducation || "--"}</td>
                        <td className="border border-gray-300 p-2 text-center">{row.artEducation || "--"}</td>
                        <td className="border border-gray-300 p-2 text-center">{row.physicalEducation || "--"}</td>
                        <td className="border border-gray-300 p-2 text-center">{row.discipline || "--"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="px-6 pb-6">
          <div className="bg-gradient-to-r from-gray-600 to-gray-800 text-white p-4 rounded-lg">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm">Class Teacher: ________________</p>
                <p className="text-xs mt-1">Signature</p>
              </div>
              <div className="text-center">
                <p className="text-sm">Principal: ________________</p>
                <p className="text-xs mt-1">Signature & Seal</p>
              </div>
              <div className="text-right">
                <p className="text-sm">Date: ________________</p>
                <p className="text-xs mt-1">Issue Date</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Minimal Template - Clean and simple design
export const MinimalTemplate = ({ studentData, user, session }) => {
  if (!studentData || !studentData.subjects) {
    return <p>No data available for this report card.</p>;
  }

  const termKeys = new Set();
  studentData?.subjects?.forEach((subject) => {
    Object.keys(subject).forEach((key) => {
      if (
        key !== "name" &&
        key !== "overallPercentage" &&
        key !== "overallGrade"
      )
        termKeys.add(key);
    });
  });
  const terms = Array.from(termKeys);

  return (
    <div className="flex justify-center items-center p-4">
      <div className="w-[210mm] h-[297mm] mx-auto bg-white border border-gray-300">
        {/* Minimal Header */}
        <div className="border-b-2 border-gray-800 p-6">
          <div className="flex items-center justify-between">
            <div className="h-16 w-16">
              <img
                src={user?.logoImage?.url || "https://logowik.com/content/uploads/images/cbse-central-board-of-secondary-education-colored7663.jpg"}
                alt="School Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="text-center flex-1">
              <h1 className="text-2xl font-bold text-gray-800">{user?.schoolName}</h1>
              <p className="text-gray-600 text-sm mt-1">{user?.address}</p>
              <p className="text-gray-500 text-xs mt-2">Academic Report Card - {session?.sessionName}</p>
            </div>
            <div className="text-right text-xs text-gray-500">
              <p>School Code: {user?.schoolCode || "#####"}</p>
            </div>
          </div>
        </div>

        {/* Student Info - Minimal */}
        <div className="p-6 border-b border-gray-200">
          <div className="grid grid-cols-3 gap-6 text-sm">
            <div>
              <span className="text-gray-500">Student Name:</span>
              <p className="font-medium">{studentData.studentName}</p>
            </div>
            <div>
              <span className="text-gray-500">Class & Section:</span>
              <p className="font-medium">{studentData.class} - {studentData.section}</p>
            </div>
            <div>
              <span className="text-gray-500">Roll Number:</span>
              <p className="font-medium">{studentData.rollNo}</p>
            </div>
          </div>
        </div>

        {/* Academic Results - Minimal Table */}
        <div className="p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 border-b border-gray-300 pb-2">
            Academic Performance
          </h3>
          
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b-2 border-gray-800">
                <th className="text-left p-2 font-semibold">Subject</th>
                {terms.map((term) => (
                  <th key={term} className="text-center p-2 font-semibold">
                    {term.replace(/term/i, "Term ")}
                  </th>
                ))}
                <th className="text-center p-2 font-semibold">Grade</th>
              </tr>
            </thead>
            <tbody>
              {studentData?.subjects?.map((subject, idx) => (
                <tr key={idx} className="border-b border-gray-200">
                  <td className="p-2 font-medium">{subject.name}</td>
                  {terms.map((term) => (
                    <td key={term} className="p-2 text-center">
                      {subject[term]?.total ?? "--"} / {subject[term]?.grade ?? "--"}
                    </td>
                  ))}
                  <td className="p-2 text-center font-bold">
                    {subject.overallGrade || subject[terms[terms.length - 1]]?.grade || "--"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Minimal Footer */}
        <div className="absolute bottom-6 left-6 right-6">
          <div className="border-t border-gray-300 pt-4">
            <div className="flex justify-between text-sm">
              <div>
                <p>Class Teacher</p>
                <div className="border-b border-gray-400 w-32 mt-4"></div>
              </div>
              <div className="text-center">
                <p>Principal</p>
                <div className="border-b border-gray-400 w-32 mt-4"></div>
              </div>
              <div className="text-right">
                <p>Date: ___________</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Creative Template - Colorful and engaging design
export const CreativeTemplate = ({ studentData, user, session }) => {
  if (!studentData || !studentData.subjects) {
    return <p>No data available for this report card.</p>;
  }

  const termKeys = new Set();
  studentData?.subjects?.forEach((subject) => {
    Object.keys(subject).forEach((key) => {
      if (
        key !== "name" &&
        key !== "overallPercentage" &&
        key !== "overallGrade"
      )
        termKeys.add(key);
    });
  });
  const terms = Array.from(termKeys);

  const assessmentMap = new Map();
  studentData?.subjects?.forEach((subject) => {
    terms.forEach((term) => {
      if (subject[term]) {
        const assessments = new Set(
          Object.keys(subject[term]).filter(
            (key) =>
              key !== "total" &&
              key !== "grade" &&
              key !== "percentage" &&
              key !== "totalPossibleMarks"
          )
        );
        assessmentMap.set(term, assessments);
      }
    });
  });

  const getGradeColor = (grade) => {
    switch (grade) {
      case 'A+':
      case 'A1': return 'text-green-600 bg-green-100';
      case 'A':
      case 'A2': return 'text-blue-600 bg-blue-100';
      case 'B+':
      case 'B1': return 'text-yellow-600 bg-yellow-100';
      case 'B':
      case 'B2': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="flex justify-center items-center p-4">
      <div className="w-[210mm] h-[297mm] mx-auto bg-white relative overflow-hidden">
        {/* Creative Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 w-32 h-32 bg-blue-500 rounded-full -translate-x-16 -translate-y-16"></div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500 rounded-full translate-x-12 -translate-y-12"></div>
          <div className="absolute bottom-0 left-0 w-28 h-28 bg-green-500 rounded-full -translate-x-14 translate-y-14"></div>
          <div className="absolute bottom-0 right-0 w-20 h-20 bg-pink-500 rounded-full translate-x-10 translate-y-10"></div>
        </div>

        {/* Creative Header */}
        <div className="relative z-10 bg-gradient-to-r from-purple-600 via-blue-600 to-teal-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="h-20 w-20 bg-white rounded-full p-2 shadow-lg">
              <img
                src={user?.logoImage?.url || "https://logowik.com/content/uploads/images/cbse-central-board-of-secondary-education-colored7663.jpg"}
                alt="School Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="text-center flex-1">
              <h1 className="text-3xl font-bold drop-shadow-lg">{user?.schoolName}</h1>
              <p className="text-blue-100 mt-1 text-lg">{user?.address}</p>
              <div className="bg-white/20 backdrop-blur-sm rounded-full px-6 py-2 mt-3 inline-block">
                <span className="text-lg font-semibold">🎓 Academic Excellence Report</span>
              </div>
            </div>
            <div className="text-right">
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 shadow-lg">
                <p className="text-sm">📅 {session?.sessionName}</p>
                <p className="text-sm">🏫 Code: {user?.schoolCode || "#####"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Student Information with Creative Cards */}
        <div className="relative z-10 p-6 bg-gradient-to-br from-blue-50 to-purple-50">
          <div className="bg-white rounded-2xl p-5 shadow-xl border-l-4 border-purple-500">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <span className="text-2xl mr-2">👨‍🎓</span>
              Student Profile
            </h2>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="bg-gradient-to-r from-blue-100 to-blue-200 p-3 rounded-lg">
                <span className="font-semibold text-blue-800">📝 Name:</span>
                <p className="text-gray-800 font-bold">{studentData.studentName}</p>
              </div>
              <div className="bg-gradient-to-r from-green-100 to-green-200 p-3 rounded-lg">
                <span className="font-semibold text-green-800">🎯 Class:</span>
                <p className="text-gray-800 font-bold">{studentData.class} - {studentData.section}</p>
              </div>
              <div className="bg-gradient-to-r from-purple-100 to-purple-200 p-3 rounded-lg">
                <span className="font-semibold text-purple-800">🔢 Roll No:</span>
                <p className="text-gray-800 font-bold">{studentData.rollNo}</p>
              </div>
              <div className="bg-gradient-to-r from-yellow-100 to-yellow-200 p-3 rounded-lg">
                <span className="font-semibold text-yellow-800">🆔 Admission:</span>
                <p className="text-gray-800 font-bold">{studentData.admissionNumber}</p>
              </div>
              <div className="bg-gradient-to-r from-pink-100 to-pink-200 p-3 rounded-lg">
                <span className="font-semibold text-pink-800">👨 Father:</span>
                <p className="text-gray-800 font-bold">{studentData.fatherName}</p>
              </div>
              <div className="bg-gradient-to-r from-indigo-100 to-indigo-200 p-3 rounded-lg">
                <span className="font-semibold text-indigo-800">👩 Mother:</span>
                <p className="text-gray-800 font-bold">{studentData.motherName}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Academic Performance with Creative Design */}
        <div className="relative z-10 px-6 pb-4">
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border-l-4 border-green-500">
            <div className="bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 text-white p-4">
              <h3 className="text-xl font-bold flex items-center">
                <span className="text-2xl mr-2">📊</span>
                Academic Achievement Dashboard
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gradient-to-r from-gray-100 to-gray-200">
                    <th className="border border-gray-300 p-3 text-left font-bold text-gray-800">
                      📚 Subject
                    </th>
                    {terms.map((term, index) => (
                      <th
                        key={term}
                        colSpan={(assessmentMap.get(term)?.size || 0) + 2}
                        className={`border border-gray-300 p-3 text-center font-bold text-white ${
                          index % 2 === 0 ? 'bg-blue-500' : 'bg-purple-500'
                        }`}
                      >
                        🎯 {term.toUpperCase().replace(/term/i, "TERM ")}
                      </th>
                    ))}
                    <th className="border border-gray-300 p-3 text-center bg-green-500 text-white font-bold">
                      🏆 Final Grade
                    </th>
                  </tr>
                </thead>
              </table>
            </div>
          </div>
        </div>

        {/* Creative Footer */}
        <div className="relative z-10 px-6 pb-6">
          <div className="bg-gradient-to-r from-gray-700 via-gray-800 to-gray-900 text-white p-4 rounded-2xl shadow-xl">
            <div className="flex justify-between items-center">
              <div className="text-center">
                <p className="text-sm font-semibold">👨‍🏫 Class Teacher</p>
                <div className="border-b-2 border-white w-32 mt-3"></div>
                <p className="text-xs mt-1">Signature</p>
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold">🎓 Principal</p>
                <div className="border-b-2 border-white w-32 mt-3"></div>
                <p className="text-xs mt-1">Signature & Seal</p>
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold">📅 Issue Date</p>
                <div className="border-b-2 border-white w-32 mt-3"></div>
                <p className="text-xs mt-1">Date</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
