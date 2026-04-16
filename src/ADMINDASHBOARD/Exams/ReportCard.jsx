import React, { useEffect, useRef, useState, useCallback } from "react";
import { useReactToPrint } from "react-to-print";
import { useStateContext } from "../../contexts/ContextProvider";
import { MdDownload, MdFilterList, MdSettings } from "react-icons/md";
import { toast } from "react-toastify";
import { ActiveStudents, AdminGetAllClasses, examresult, Allexamresult } from "../../Network/AdminApi";
import { ReactSelect } from "../../Dynamic/ReactSelect/ReactSelect";
import logo from "../../ShikshMitraWebsite/assets/school logo.jpg";
import sign from "../../ShikshMitraWebsite/assets/sign.png";
import PageHeaderWithBreadcrumb from "../../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../../Dynamic/BreadcrumbList";
import Button from "../../Dynamic/utils/Button";
import { motion } from "framer-motion";
import axios from "axios";
import { API_CONFIG } from "../../config/apiConfig";
import { ModernTemplate, MinimalTemplate, CreativeTemplate } from "./ReportCardTemplates";

const ReportCard = () => {
  const { setIsLoader, currentColor } = useStateContext();
  const [getClass, setGetClass] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [availableSections, setAvailableSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState("");
  const [allStudents, setAllStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isAllStudentsSelected, setIsAllStudentsSelected] = useState(false);
  const [dataToReport, setDataToReport] = useState({});
  const componentPDF = useRef();

  // Dynamic report generation states
  const [availableExams, setAvailableExams] = useState([]);
  const [selectedExams, setSelectedExams] = useState([]);
  const [selectedTerms, setSelectedTerms] = useState([]);
  const [reportType, setReportType] = useState("comprehensive");
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [reportTemplate, setReportTemplate] = useState("standard");
  const authToken = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));
  const session = JSON.parse(localStorage.getItem("session"));

  const generatePDF = useReactToPrint({
    content: () => componentPDF.current,
    documentTitle: `${
      isAllStudentsSelected
        ? "All_Students_Report_Cards"
        : selectedStudent?.studentName || "Student"
    }_Report_Card`,
    onAfterPrint: () => toast.success("Downloaded successfully"),
  });

  // Fetch available exams for dynamic selection
  const fetchAvailableExams = useCallback(async () => {
    if (!selectedClass || !selectedSection) return;

    try {
      const response = await axios.get(`${API_CONFIG.API_URL}/exam/exams`, {
        params: {
          className: selectedClass,
          section: selectedSection
        },
        withCredentials: true,
        headers: { Authorization: `Bearer ${authToken}` }
      });

      if (response?.data?.success) {
        setAvailableExams(response.data.exams || []);
      }
    } catch (error) {
      console.error("Error fetching exams:", error);
    }
  }, [selectedClass, selectedSection, authToken]);

  const fetchFullReportCard = useCallback(async (studentId = "") => {
    setIsLoader(true);
    try {
      let response;

      // Build query parameters for dynamic report generation
      const queryParams = new URLSearchParams();
      if (selectedExams.length > 0) {
        queryParams.append('examIds', selectedExams.join(','));
      }
      if (selectedTerms.length > 0) {
        queryParams.append('terms', selectedTerms.join(','));
      }
      queryParams.append('reportType', reportType);

      if (studentId === "all") {
        response = await Allexamresult(selectedClass, selectedSection);
      } else {
        const url = `${API_CONFIG.API_URL}/exam/results/${studentId}/report?${queryParams.toString()}`;
        response = await axios.get(url, {
          withCredentials: true,
          headers: { Authorization: `Bearer ${authToken}` }
        });
        response = response.data;
      }

      if (response?.success) {
        setIsLoader(false);
        toast.success(response?.success || "Report generated successfully");
        setDataToReport(studentId === "all" ? response?.reportCards || [] : response?.reportCard || {});
      } else {
        toast.error(response?.message);
      }
    } catch (error) {
      console.error("Error fetching full report card:", error);
      toast.error("Error fetching report card: " + (error.response?.data?.message || error.message));
    } finally {
      setIsLoader(false);
    }
  }, [selectedClass, selectedSection, selectedExams, selectedTerms, reportType, authToken]);

  const allStudent = useCallback(async () => {
    setIsLoader(true);
    try {
      const response = await ActiveStudents(session);
      if (response?.students?.data) {
        const filterStudent = response?.students?.data?.filter(
          (val) => val.class === selectedClass && val.section === selectedSection
        );
        setAllStudents(filterStudent || response.students.data);
      }
    } catch (error) {
      console.error("Error fetching students:", error);
      toast.error("Error fetching students.");
    } finally {
      setIsLoader(false);
    }
  }, [selectedClass, selectedSection]);

  useEffect(() => {
    allStudent();
    if (selectedClass && selectedSection) {
      fetchAvailableExams();
    }
  }, [allStudent, selectedClass, selectedSection, fetchAvailableExams]);

  const handleClassChange = (e) => {
    const selectedClassName = e.target.value;
    setSelectedClass(selectedClassName);
    const selectedClassObj = getClass.find((cls) => cls.className === selectedClassName);
    setAvailableSections(selectedClassObj ? selectedClassObj.sections : []);
    setSelectedSection("");
  };

  const handleSectionChange = (e) => {
    setSelectedSection(e.target.value);
  };

  const getAllClass = useCallback(async () => {
    setIsLoader(true);
    try {
      const response = await AdminGetAllClasses();
      if (response?.success) {
        setIsLoader(false);
        setGetClass(response.classes.sort((a, b) => a - b));
      } else {
        toast.error(response?.message || "Failed to fetch classes.");
      }
    } catch (error) {
      console.error("Error fetching classes:", error);
      toast.error("Error fetching classes.");
    } finally {
      setIsLoader(false);
    }
  }, []);

  useEffect(() => {
    getAllClass();
  }, [getAllClass]);

  const dynamicOptions = getClass.map((cls) => ({
    label: cls.className,
    value: cls.className,
  }));

  const DynamicSection = availableSections.map((item) => ({
    label: item,
    value: item,
  }));

  const handleStudentChange = useCallback(async (e) => {
    const selectedValue = e.target.value;
    setDataToReport({});
    setSelectedStudent(null);
    setIsAllStudentsSelected(false);

    if (selectedValue === "all") {
      setIsAllStudentsSelected(true);
      await fetchFullReportCard("all");
    } else if (selectedValue) {
      const selected = allStudents.find((student) => student?.studentId === selectedValue);
      setSelectedStudent(selected);
      if (selected?.studentId) {
        await fetchFullReportCard(selected.studentId);
      }
    }
  }, [allStudents, fetchFullReportCard]);

  const renderReportCard = (studentData = dataToReport) => {
    // Use the selected template
    switch (reportTemplate) {
      case 'modern':
        return <ModernTemplate studentData={studentData} user={user} session={session} />;
      case 'minimal':
        return <MinimalTemplate studentData={studentData} user={user} session={session} />;
      case 'creative':
        return <CreativeTemplate studentData={studentData} user={user} session={session} />;
      default:
        // Standard template (existing implementation)
        break;
    }

    // Extract unique term keys dynamically from subjects
    const termKeys = new Set();
    studentData?.subjects?.forEach((subject) => {
      Object.keys(subject).forEach((key) => {
        if (key !== "name" && key !== "overallPercentage" && key !== "overallGrade") termKeys.add(key);
      });
    });
    const terms = Array.from(termKeys);

    // Extract unique assessment names dynamically for each term
    const assessmentMap = new Map();
    studentData?.subjects?.forEach((subject) => {
      terms.forEach((term) => {
        if (subject[term]) {
          const assessments = new Set(
            Object.keys(subject[term]).filter((key) => key !== "total" && key !== "grade" && key !== "percentage" && key !== "totalPossibleMarks" && key !== "totalMarks")
          );
          assessmentMap.set(term, assessments);
        }
      });
    });

    const getPerformanceLabel = (percentage) => {
      if (percentage >= 90 && percentage <= 100) return "Excellent, Performance! Keep it up" ;
      if (percentage >= 70 && percentage < 90) return "Very Good,Performance! Keep it up ";
      if (percentage >= 50 && percentage < 70) return "Good, Performance! Keep it up ";
      if (percentage >= 40 &&  percentage < 50) return "Fair, Performance! Keep it up";
      if (percentage >= 0 &&  percentage < 50) return "More focus is required. Have the potential to grow";
      if ( percentage < 40) return "More focus is required. Have the potential to grow";
    };

    return (
      <div className="flex justify-center items-center p-2">
        <div className=" px-2 pt-2 border-8 bg-blue-800   w-[210mm] h-[290mm] mx-auto ">
       <div className="rounded-3xl bg-white p-2 relative pt-5 h-[280mm]">
        <span className="absolute top-0 font-semibold left-1/2 text-blue-800">RECOGNISED</span>
        <span className="absolute top-0 font-semibold right-3 text-blue-800">
          School Code : {user && user.schoolCode ? user.schoolCode : '#####'}
        </span>
         <div className="flex gap-10">
            <div className="text-center mb-2 h-28 w-28 object-contain">
              <img
                className="scale-100"
                src={user?.logoImage?.url || "https://logowik.com/content/uploads/images/cbse-central-board-of-secondary-education-colored7663.jpg"}
                alt=""
              />
            </div>
            <div className="text-center mb-4">
              <h2 className="text-[40px] font-extrabold text-red-800 uppercase font-serif">{user?.schoolName}</h2>
              <p className="text-base font-semibold">{user?.address}</p>
              <p className="text-lg font-semibold  text-blue-800">MOB : {user?.contact}</p>

              <span className="text-lg font-semibold bg-[#a52a2a] px-2 py-1 text-white">PROGRESS REPORT CARD</span>

              <p className="text-[18px] font-semibold  text-blue-800"> SESSION {session}</p>
            </div>
          </div>

          <div className="flex gap-4 mb-4">
            <table className="w-full border border-black   text-sm bg-[#d4ede5]">
              <tbody>
                <tr className="border border-black">
                  <td className="p-1 border border-black uppercase text-[14px]  font-semibold w-[140px]">Student Name</td>
                  <td className="p-1 border border-black font-semibold text-[14px] uppercase">{studentData?.name}</td>
                </tr>
                <tr className="border border-black">
                  <td className="p-1 border border-black font-semibold uppercase text-[14px]  w-[140px]">Class-Sec</td>
                  <td className="p-1 border border-black font-semibold text-[14px]uppercase ">{studentData?.class}</td>
                </tr>
                <tr className="border border-black">
                  <td className="p-1 border border-black font-semibold uppercase text-[14px]  w-[140px]">Adm No</td>
                  <td className="p-1 border border-black font-semibold text-[14px]  text-blue-900 uppercase"></td>
                </tr>
              </tbody>
            </table>
            <table className="w-full border border-black  text-sm bg-[#d4ede5]">
              <tbody>
                <tr className="border border-black">
                  <td className="p-1 border border-black font-semibold uppercase text-[14px]  w-[140px]">Date of Birth</td>
                  <td className="p-1 border border-black font-semibold text-[14px] ">
                    {studentData?.dob ? new Date(studentData.dob).toLocaleDateString() : "--"}
                  </td>
                </tr>
                <tr className="border border-black">
                  <td className="p-1 border border-black font-semibold uppercase text-[14px]  w-[140px]">Mother's Name</td>
                  <td className="p-1 border border-black font-semibold text-[14px] uppercase ">{studentData?.motherName}</td>
                </tr>
                <tr className="border border-black">
                  <td className="p-1 border border-black font-semibold uppercase text-[14px]  w-[140px]">Father's Name</td>
                  <td className="p-1 border border-black font-semibold text-[14px] uppercase ">{studentData?.fatherName}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h1 className="uppercase p-[6px] font-bold bg-[#d3a9a9] text-white w-full">Scholastic Exam</h1>
          <table className="w-full border border-black text-center text-sm mb-4">
            <thead>
              <tr>
                <th rowSpan="2" className="border border-black bg-blue-800 text-white p-1">SUBJECT</th>
                {terms.map((term) => (
                  <th
                    key={term}
                    colSpan={(assessmentMap.get(term)?.size || 0) + 2}
                    className="border border-black p-1 bg-blue-800 text-white uppercase"
                  >
                    {term.toUpperCase().replace(/term/i, "TERM ")}
                  </th>
                ))}
                <th rowSpan="2" className="border border-black p-1 bg-blue-800 text-white">FINAL GRADE</th>
              </tr>
              <tr>
                {terms.map((term) => (
                  <React.Fragment key={term}>
                    {Array.from(assessmentMap.get(term) || []).map((header) => (
                      <th key={header} className="border border-black p-1 bg-blue-800 text-white">
                        {header}
                        <div className="text-xs uppercase">({studentData?.subjects?.[0]?.[term]?.[header]?.totalMarks || '--'})</div>
                      </th>
                    ))}
                    <th className="border border-black p-1 bg-blue-800 text-white">
                     TOTAL
                      <div className="text-xs">({studentData?.subjects?.[0]?.[term]?.totalPossibleMarks || '--'})</div>
                    </th>
                    <th className="border border-black p-1 bg-blue-800 text-white">GRADE</th>
                  </React.Fragment>
                ))}
              </tr>
            </thead>
            <tbody>
              {studentData?.subjects?.map((subject, idx) => (
                <tr key={idx} className="border border-black">
                  <td className="p-1 border border-black bg-[#ffdada]">{subject.name}</td>
                  {terms.map((term) => (
                    <React.Fragment key={term}>
                      {Array.from(assessmentMap.get(term) || []).map((header) => (
                        <td key={header} className="p-1 border border-black">
                          {subject[term]?.[header]?.marksObtained ?? "--"}
                        </td>
                      ))}
                      <td className="p-1 border border-black bg-[#f6ede2]">{subject[term]?.total ?? "--"}</td>
                      <td className="p-1 border border-black bg-[#f6ede2]">{subject[term]?.grade ?? "--"}</td>
                    </React.Fragment>
                  ))}
                  <td className="p-1 border border-black bg-[#f0f8ff]">
                    {subject.overallGrade || subject[terms[terms.length - 1]]?.grade || "--"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Render co-scholastic exams grouped by individual exams */}
          {(() => {
            const coScholasticExams = studentData?.coScholasticExams || [];
            if (coScholasticExams.length > 0) {
              return (
                <>
                  <h1 className="uppercase p-[6px] font-bold bg-[#d3a9a9] text-white w-full">Co Scholastic Exams</h1>
                  {coScholasticExams.map((exam, index) => {
                    if (!exam || !exam.areas || !exam.areas.length) return null;

                    return (
                      <div key={exam.coScholasticExamId || index} className="mb-4">
                        <h2 className="uppercase p-[4px] font-bold bg-[#f0e68c] text-black w-full text-sm mb-2 border border-black">
                          🏆 {exam.name || `Co-Scholastic Exam ${index + 1}`}
                        </h2>
                        <table className="w-full border border-black text-center text-xs mb-2">
                          <tbody>
                            {(exam.areas || []).map((area, areaIndex) => (
                              <tr key={`${exam.coScholasticExamId || index}-area-${areaIndex}`} className="border border-black">
                                <td className="p-1 border border-black whitespace-nowrap bg-[#f0f0f0] font-semibold w-[200px] text-left">
                                  {area.name || area.areaName || `Area ${areaIndex + 1}`}
                                </td>
                                <td className="p-1 border border-black whitespace-nowrap font-bold">
                                  {area.grade?.toUpperCase() || "--"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    );
                  })}
                </>
              );
            } else if (studentData?.coScholastic && Array.isArray(studentData.coScholastic)) {
              // Fallback to traditional term-based format for backward compatibility
              const coScholasticAreas = new Set();
              studentData.coScholastic.forEach((row) => {
                Object.keys(row).forEach((key) => {
                  if (key !== "term" && key !== "remarks") coScholasticAreas.add(key);
                });
              });
              const coScholasticHeaders = ["Term", ...Array.from(coScholasticAreas).map(area =>
                area.split(/(?=[A-Z])/).map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(" ")
              )];

              return (
                <>
                  <h1 className="uppercase p-[6px] font-bold bg-[#d3a9a9] text-white w-full">Co Scholastic Exam</h1>
                  <table className="w-full border border-black text-center text-sm mb-4">
                    <thead>
                      <tr>
                        {coScholasticHeaders.map((heading, i) => (
                          <th key={i} className="border border-black p-1  bg-blue-800 text-white uppercase">{heading}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {studentData.coScholastic.map((row, idx) => (
                        <tr key={idx} className="border border-black">
                          <td className="p-1 border border-black whitespace-nowrap ">{row.term}</td>
                          {Array.from(coScholasticAreas).map((area) => (
                            <td key={area} className="p-1 border border-black whitespace-nowrap">
                              {row[area] ?? "--"}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              );
            }
            return null;
          })()}

          <h1 className="uppercase p-[6px] font-bold bg-[#d3a9a9] text-white w-full">Overall Performance</h1>
          <table className="w-full border border-black text-center text-sm mb-4">
            <tbody>
              <tr>
                <th className="border border-black p-1 text-start">Total Marks Obtained</th>
                <td className="border border-black p-1">{(studentData?.overallTotals?.totalMarksObtained)}</td>
              </tr>
              <tr>
                <th className="border border-black p-1 text-start">Total Marks</th>
                <td className="border border-black p-1">{(studentData?.overallTotals?.totalPossibleMarks)}</td>
              </tr>
              <tr>
                <th className="border border-black p-1 text-start">Overall Percentage</th>
                <td className="border border-black p-1">{studentData?.overallPercentage}</td>
              </tr>
              <tr>
                <th className="border border-black p-1 text-start">Overall Grade</th>
                <td className="border border-black p-1">{studentData?.overallGrade}</td>
              </tr>
            </tbody>
          </table>

          <p className="text-center font-bold text-sm mb-4 text-green-900 uppercase">RESULT: Promoted to Class __________________</p>

          <div className="flex text-sm font-semibold mb-4">
            <div className="text-center flex">
              <span>Class Teacher Remarks : </span>
              <p className="border-b-2 border-dotted border-black text-blue-800"> {getPerformanceLabel(studentData?.overallPercentage)}</p>
            </div>
          </div>

          <div className="flex justify-around text-sm font-semibold mt-6">
            <div className="text-center">
              <p>__________________</p>
              <p>Class Teacher</p>
            </div>
            <div className="text-center invisible">
              <p>__________________</p>
              <p>Exam I/C</p>
            </div>
            <div className="text-center">
              <img src={sign} alt="" className="border-b-2 border-solid border-black h-[35px]" />
              <p>Principal</p>
            </div>
          </div>
        </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <PageHeaderWithBreadcrumb breadcrumbItems={BreadcrumbList.admission} title="Report Card" />
      <div className=" ">
        {/* Enhanced Report Generation Interface */}
        <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 p-8 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Report Card Generation</h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Generate comprehensive student report cards with advanced options</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <MdSettings className="w-4 h-4" />
                Advanced Options
              </button>
            </div>
          </div>

          {/* Basic Selection */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Select Class <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={selectedClass}
                  onChange={handleClassChange}
                  className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white appearance-none cursor-pointer transition-all duration-200"
                >
                  <option value="">Choose a class...</option>
                  {dynamicOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      📚 Class {option.label}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Select Section <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={selectedSection}
                  onChange={handleSectionChange}
                  disabled={!selectedClass}
                  className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white appearance-none cursor-pointer transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="">Choose a section...</option>
                  {DynamicSection.map((option) => (
                    <option key={option.value} value={option.value}>
                      📝 Section {option.label}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Select Student <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  onChange={handleStudentChange}
                  value={isAllStudentsSelected ? "all" : selectedStudent?.studentId || ""}
                  disabled={!selectedClass || !selectedSection}
                  className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white appearance-none cursor-pointer transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="">Choose a student...</option>
                  <option value="all">👥 All Students</option>
                  {allStudents.map((student) => (
                    <option key={student?.studentId} value={student?.studentId}>
                      👤 {student?.studentName} - Class {student?.class} {student?.section} (Roll: {student?.rollNo})
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Report Type Selection */}
          <div className="border-t pt-4">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Report Type
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { value: "comprehensive", label: "Comprehensive", desc: "All terms & exams" },
                { value: "termwise", label: "Term-wise", desc: "Select specific terms" },
                { value: "examwise", label: "Exam-wise", desc: "Select specific exams" },
                { value: "combined", label: "Combined", desc: "Custom selection" }
              ].map((type) => (
                <motion.div
                  key={type.value}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                    reportType === type.value
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setReportType(type.value)}
                >
                  <div className="font-medium">{type.label}</div>
                  <div className="text-xs text-gray-500 mt-1">{type.desc}</div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Advanced Options Toggle */}
          <div className="border-t pt-4">
            <button
              onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
            >
              <MdSettings className="text-lg" />
              Advanced Options
              <motion.div
                animate={{ rotate: showAdvancedOptions ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                ▼
              </motion.div>
            </button>
          </div>

          {/* Advanced Options Panel */}
          <motion.div
            initial={false}
            animate={{ height: showAdvancedOptions ? "auto" : 0, opacity: showAdvancedOptions ? 1 : 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="space-y-4 pt-4 border-t">
              {/* Term Selection */}
              {(reportType === "termwise" || reportType === "combined") && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Terms
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {["Term 1", "Term 2", "Annual"].map((term) => (
                      <label key={term} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedTerms.includes(term)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedTerms([...selectedTerms, term]);
                            } else {
                              setSelectedTerms(selectedTerms.filter(t => t !== term));
                            }
                          }}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm">{term}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Exam Selection */}
              {(reportType === "examwise" || reportType === "combined") && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Exams
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-32 overflow-y-auto">
                    {availableExams.map((exam) => (
                      <label key={exam.examId} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedExams.includes(exam.examId)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedExams([...selectedExams, exam.examId]);
                            } else {
                              setSelectedExams(selectedExams.filter(id => id !== exam.examId));
                            }
                          }}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm">{exam.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Template Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Report Template
                </label>
                <select
                  value={reportTemplate}
                  onChange={(e) => setReportTemplate(e.target.value)}
                  className="w-full md:w-48 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="standard">Standard Template</option>
                  <option value="modern">Modern Template</option>
                  <option value="minimal">Minimal Template</option>
                </select>
              </div>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 pt-4 border-t">
            <Button
              onClick={generatePDF}
              Icon={<MdDownload />}
              name="Generate Report"
              color="green"
              className="flex-1 md:flex-none"
            />
            <Button
              onClick={() => {
                setSelectedExams([]);
                setSelectedTerms([]);
                setReportType("comprehensive");
                setReportTemplate("standard");
              }}
              Icon={<MdFilterList />}
              name="Reset Filters"
              color="gray"
              className="flex-1 md:flex-none"
            />
          </div>
        </div>

        <div ref={componentPDF}>
          {isAllStudentsSelected ? (
            Array.isArray(dataToReport) ? (
              dataToReport?.map((student, index) => (
                <div key={index} style={{ pageBreakAfter: "always" }}>
                  {renderReportCard(student)}
                </div>
              ))
            ) : (
              <div>No data to display.</div>
            )
          ) : (
            dataToReport && Object.keys(dataToReport).length > 0 ? (
              renderReportCard(dataToReport)
            ) : (
              <div>No data to display.</div>
            )
          )}
        </div>
      </div>
    </>
  );
};

export default ReportCard;
