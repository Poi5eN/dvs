import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiDownload, 
  FiPrinter, 
  FiMail, 
  FiShare2, 
  FiUsers, 
  FiFileText,
  FiFilter,
  FiSearch,
  FiGrid,
  FiList,
  FiEye,
  FiSettings,
  FiCalendar,
  FiBookOpen,
  FiAward,
  FiTrendingUp,
  FiBarChart3
} from 'react-icons/fi';
import { useReactToPrint } from 'react-to-print';
import { toast } from 'react-toastify';
import { useStateContext } from '../../../contexts/ContextProvider';
import { ActiveStudents, AdminGetAllClasses, examresult, Allexamresult } from '../../../Network/AdminApi';
import moment from 'moment';

const ReportGenerationSystem = () => {
  const { currentColor, setIsLoader, screenSize } = useStateContext();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [availableSections, setAvailableSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState('');
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [reportData, setReportData] = useState({});
  const [reportType, setReportType] = useState('detailed'); // 'detailed', 'summary', 'progress', 'termwise'
  const [templateStyle, setTemplateStyle] = useState('modern'); // 'modern', 'classic', 'minimal'
  const [viewMode, setViewMode] = useState('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [bulkGeneration, setBulkGeneration] = useState(false);
  const [selectedTerm, setSelectedTerm] = useState(''); // 'term1', 'term2', 'annual'
  const [academicYear, setAcademicYear] = useState('2024-25');
  const [includeGrades, setIncludeGrades] = useState(true);
  const [includeAttendance, setIncludeAttendance] = useState(true);
  const [includeRemarks, setIncludeRemarks] = useState(true);
  const [individualPDFGeneration, setIndividualPDFGeneration] = useState(false);
  const [generatingIndividualPDFs, setGeneratingIndividualPDFs] = useState(false);
  
  const componentPDF = useRef();
  const session = JSON.parse(localStorage.getItem("session"));
  const user = JSON.parse(localStorage.getItem("user"));
  const isMobile = screenSize <= 768;

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClass && selectedSection) {
      fetchStudents();
    }
  }, [selectedClass, selectedSection]);

  const fetchClasses = async () => {
    try {
      setIsLoader(true);
      const response = await AdminGetAllClasses();
      if (response?.classes) {
        setClasses(response.classes);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
      toast.error('Failed to fetch classes');
    } finally {
      setIsLoader(false);
    }
  };

  const fetchStudents = async () => {
    try {
      setIsLoader(true);
      const response = await ActiveStudents(session);
      if (response?.students?.data) {
        const filteredStudents = response.students.data.filter(
          student => student.class === selectedClass && student.section === selectedSection
        );
        setStudents(filteredStudents);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Failed to fetch students');
    } finally {
      setIsLoader(false);
    }
  };

  const generateReportCard = useReactToPrint({
    content: () => componentPDF.current,
    documentTitle: `${bulkGeneration ? 'Bulk_Report_Cards' : selectedStudents[0]?.studentName || 'Student'}_Report_Card`,
    onAfterPrint: () => {
      toast.success('Report card downloaded successfully');
      setIsGenerating(false);
    },
    pageStyle: `
      @page {
        size: A4;
        margin: 10mm;
      }
      @media print {
        .page-break {
          page-break-before: always;
        }
      }
    `,
  });

  // Individual PDF generation for each student
  const generateIndividualPDFs = async () => {
    if (selectedStudents.length === 0) {
      toast.warning('Please select at least one student');
      return;
    }

    try {
      setGeneratingIndividualPDFs(true);
      setIsLoader(true);

      for (let i = 0; i < selectedStudents.length; i++) {
        const student = selectedStudents[i];

        // Generate report data for this student
        const reportResponse = await generateStudentReport(student);

        if (reportResponse?.success) {
          // Set report data for this specific student
          setReportData({ [student.studentId]: reportResponse });

          // Wait a moment for the component to update
          await new Promise(resolve => setTimeout(resolve, 500));

          // Trigger the existing print function
          generateReportCard();

          // Wait before processing next student
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }

      toast.success(`Individual PDFs generated for ${selectedStudents.length} students`);
    } catch (error) {
      console.error('Error generating individual PDFs:', error);
      toast.error('Failed to generate individual PDFs');
    } finally {
      setGeneratingIndividualPDFs(false);
      setIsLoader(false);
    }
  };

  const handleGenerateReport = async () => {
    if (selectedStudents.length === 0) {
      toast.warning('Please select at least one student');
      return;
    }

    if (reportType === 'termwise' && !selectedTerm) {
      toast.warning('Please select a term for term-wise reports');
      return;
    }

    try {
      setIsGenerating(true);
      setIsLoader(true);

      if (bulkGeneration) {
        // Generate reports for all selected students
        const reports = await Promise.all(
          selectedStudents.map(student => generateStudentReport(student))
        );

        const validReports = reports.filter(report => report?.success);
        if (validReports.length > 0) {
          setReportData(validReports.map(report => report.reportCard));
          setTimeout(() => generateReportCard(), 500);
        } else {
          toast.error('No valid report data found');
        }
      } else {
        // Generate report for single student
        const response = await generateStudentReport(selectedStudents[0]);
        if (response?.success) {
          setReportData(response.reportCard);
          setTimeout(() => generateReportCard(), 500);
        } else {
          toast.error('Failed to generate report card');
        }
      }
    } catch (error) {
      console.error('Error generating report:', error);
      toast.error('Failed to generate report card');
    } finally {
      setIsLoader(false);
    }
  };

  const generateStudentReport = async (student) => {
    try {
      // Base report data
      let reportResponse;

      if (reportType === 'termwise') {
        // Generate term-specific report
        reportResponse = await examresult(student.studentId, {
          term: selectedTerm,
          academicYear: academicYear,
          includeGrades: includeGrades,
          includeAttendance: includeAttendance,
          includeRemarks: includeRemarks
        });
      } else {
        // Generate standard report
        reportResponse = await examresult(student.studentId);
      }

      if (reportResponse?.success) {
        // Enhance report data with term-wise information
        const enhancedReport = {
          ...reportResponse.reportCard,
          reportType: reportType,
          selectedTerm: selectedTerm,
          academicYear: academicYear,
          templateStyle: templateStyle,
          generatedAt: new Date().toISOString(),
          includeGrades: includeGrades,
          includeAttendance: includeAttendance,
          includeRemarks: includeRemarks
        };

        return { success: true, reportCard: enhancedReport };
      }

      return { success: false };
    } catch (error) {
      console.error('Error generating student report:', error);
      return { success: false };
    }
  };

  const handlePreview = async () => {
    if (selectedStudents.length === 0) {
      toast.warning('Please select a student to preview');
      return;
    }

    try {
      setIsLoader(true);
      const response = await examresult(selectedStudents[0].studentId);
      if (response?.success) {
        setReportData(response.reportCard);
        setPreviewMode(true);
      } else {
        toast.error('Failed to load report data');
      }
    } catch (error) {
      console.error('Error loading preview:', error);
      toast.error('Failed to load preview');
    } finally {
      setIsLoader(false);
    }
  };

  const handleClassChange = (e) => {
    const className = e.target.value;
    setSelectedClass(className);
    const selectedClassObj = classes.find(cls => cls.className === className);
    setAvailableSections(selectedClassObj ? selectedClassObj.sections : []);
    setSelectedSection('');
    setSelectedStudents([]);
  };

  const handleStudentSelection = (student) => {
    if (bulkGeneration) {
      setSelectedStudents(prev => {
        const isSelected = prev.find(s => s.studentId === student.studentId);
        if (isSelected) {
          return prev.filter(s => s.studentId !== student.studentId);
        } else {
          return [...prev, student];
        }
      });
    } else {
      setSelectedStudents([student]);
    }
  };

  const selectAllStudents = () => {
    if (selectedStudents.length === filteredStudents.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(filteredStudents);
    }
  };

  const filteredStudents = students.filter(student =>
    student.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.rollNumber?.toString().includes(searchTerm)
  );

  const getGradeColor = (grade) => {
    switch (grade?.toUpperCase()) {
      case 'A+': case 'A': return 'text-green-600 bg-green-100';
      case 'B+': case 'B': return 'text-blue-600 bg-blue-100';
      case 'C+': case 'C': return 'text-yellow-600 bg-yellow-100';
      case 'D': return 'text-orange-600 bg-orange-100';
      case 'F': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const reportTemplates = [
    { id: 'modern', name: 'Modern', description: 'Clean and contemporary design' },
    { id: 'classic', name: 'Classic', description: 'Traditional academic style' },
    { id: 'minimal', name: 'Minimal', description: 'Simple and focused layout' }
  ];

  const reportTypes = [
    { id: 'detailed', name: 'Detailed Report', description: 'Complete academic performance' },
    { id: 'summary', name: 'Summary Report', description: 'Key highlights and grades' },
    { id: 'progress', name: 'Progress Report', description: 'Term-wise comparison' },
    { id: 'termwise', name: 'Term-wise Report', description: 'Specific term performance' }
  ];

  const termOptions = [
    { id: 'term1', name: 'Term 1', description: 'First term evaluation' },
    { id: 'term2', name: 'Term 2', description: 'Second term evaluation' },
    { id: 'annual', name: 'Annual', description: 'Complete year assessment' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Report Generation System</h1>
          <p className="text-gray-600">Generate and manage student report cards with modern templates</p>
        </div>

        {/* Configuration Panel */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Configuration</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Class</label>
              <select
                value={selectedClass}
                onChange={handleClassChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select Class</option>
                {classes.map(cls => (
                  <option key={cls.className} value={cls.className}>
                    {cls.className}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Section</label>
              <select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={!selectedClass}
              >
                <option value="">Select Section</option>
                {availableSections.map(section => (
                  <option key={section} value={section}>
                    {section}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Academic Term</label>
              <select
                value={selectedTerm}
                onChange={(e) => setSelectedTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="">Select Term</option>
                {termOptions.map(term => (
                  <option key={term.id} value={term.id}>
                    {term.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Academic Year</label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="2024-25">2024-25</option>
                <option value="2023-24">2023-24</option>
                <option value="2022-23">2022-23</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {reportTypes.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Template</label>
              <select
                value={templateStyle}
                onChange={(e) => setTemplateStyle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {reportTemplates.map(template => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Additional Options for Term-wise Reports */}
          {(reportType === 'termwise' || reportType === 'progress') && (
            <div className="border-t border-gray-200 pt-6 mt-6">
              <h4 className="text-md font-semibold text-gray-900 mb-4">Report Content Options</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={includeGrades}
                    onChange={(e) => setIncludeGrades(e.target.checked)}
                    className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Include Grades</span>
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={includeAttendance}
                    onChange={(e) => setIncludeAttendance(e.target.checked)}
                    className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Include Attendance</span>
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={includeRemarks}
                    onChange={(e) => setIncludeRemarks(e.target.checked)}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Include Remarks</span>
                </label>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center mt-6">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={bulkGeneration}
                onChange={(e) => {
                  setBulkGeneration(e.target.checked);
                  setSelectedStudents([]);
                }}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Bulk Generation</span>
            </label>

            <div className="text-sm text-gray-600">
              {bulkGeneration ? 'Select multiple students for batch processing' : 'Select one student at a time'}
            </div>
          </div>
        </div>

        {/* Student Selection */}
        {selectedClass && selectedSection && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
            <div className="p-6 border-b border-gray-200">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Select Students</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {selectedStudents.length} of {filteredStudents.length} students selected
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                  <div className="relative">
                    <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search students..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`px-3 py-2 ${viewMode === 'grid' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                    >
                      <FiGrid className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`px-3 py-2 ${viewMode === 'list' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                    >
                      <FiList className="w-4 h-4" />
                    </button>
                  </div>

                  {bulkGeneration && (
                    <button
                      onClick={selectAllStudents}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                    >
                      {selectedStudents.length === filteredStudents.length ? 'Deselect All' : 'Select All'}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Students Grid/List */}
            {viewMode === 'grid' ? (
              <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredStudents.map((student) => {
                  const isSelected = selectedStudents.find(s => s.studentId === student.studentId);

                  return (
                    <motion.div
                      key={student.studentId}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`
                        p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md
                        ${isSelected ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-500' : 'border-gray-200 bg-white hover:border-gray-300'}
                      `}
                      onClick={() => handleStudentSelection(student)}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium text-blue-600">
                          {student.studentName?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-gray-900 truncate">{student.studentName}</h4>
                          <p className="text-sm text-gray-600">Roll: {student.rollNumber}</p>
                        </div>
                        {isSelected && (
                          <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        )}
                      </div>

                      <div className="text-xs text-gray-500">
                        <div>Class: {student.class} - {student.section}</div>
                        <div>ID: {student.studentId}</div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {bulkGeneration && (
                          <input
                            type="checkbox"
                            checked={selectedStudents.length === filteredStudents.length && filteredStudents.length > 0}
                            onChange={selectAllStudents}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                        )}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Roll Number</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredStudents.map((student) => {
                      const isSelected = selectedStudents.find(s => s.studentId === student.studentId);

                      return (
                        <tr
                          key={student.studentId}
                          className={`hover:bg-gray-50 transition-colors ${isSelected ? 'bg-blue-50' : ''}`}
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <input
                              type={bulkGeneration ? "checkbox" : "radio"}
                              name="selectedStudent"
                              checked={!!isSelected}
                              onChange={() => handleStudentSelection(student)}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium text-blue-600 mr-3">
                                {student.studentName?.charAt(0)?.toUpperCase() || '?'}
                              </div>
                              <div className="text-sm font-medium text-gray-900">{student.studentName}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {student.rollNumber}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {student.class} - {student.section}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedStudents([student]);
                                handlePreview();
                              }}
                              className="text-blue-600 hover:text-blue-900 mr-3"
                            >
                              <FiEye className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {filteredStudents.length === 0 && (
              <div className="p-12 text-center">
                <FiUsers className="mx-auto text-6xl text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No students found</h3>
                <p className="text-gray-500">
                  {searchTerm ? 'Try adjusting your search term' : 'No students available for this class and section'}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Action Panel */}
        {selectedStudents.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Generate Reports</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Ready to generate {reportType} report{selectedStudents.length > 1 ? 's' : ''} for {selectedStudents.length} student{selectedStudents.length > 1 ? 's' : ''}
                </p>
                {selectedStudents.length > 1 && (
                  <div className="mt-2 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                    <p className="text-sm text-purple-700">
                      <strong>Individual PDFs:</strong> Generate separate PDF files for each student containing their individual marks and performance data.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <button
                  onClick={handlePreview}
                  disabled={selectedStudents.length > 1}
                  className="flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <FiEye className="mr-2" />
                  Preview
                </button>

                <button
                  onClick={handleGenerateReport}
                  disabled={isGenerating || generatingIndividualPDFs}
                  style={{ backgroundColor: currentColor }}
                  className="flex items-center justify-center px-6 py-2 text-white rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity"
                >
                  {isGenerating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Generating...
                    </>
                  ) : (
                    <>
                      <FiDownload className="mr-2" />
                      {bulkGeneration ? 'Bulk Download' : 'Generate & Download'}
                    </>
                  )}
                </button>

                {selectedStudents.length > 1 && (
                  <button
                    onClick={generateIndividualPDFs}
                    disabled={isGenerating || generatingIndividualPDFs}
                    className="flex items-center justify-center px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
                  >
                    {generatingIndividualPDFs ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Generating Individual PDFs...
                      </>
                    ) : (
                      <>
                        <FiDownload className="mr-2" />
                        Individual PDFs
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{selectedStudents.length}</div>
                <div className="text-sm text-gray-600">Selected</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{reportType === 'detailed' ? '8-12' : '4-6'}</div>
                <div className="text-sm text-gray-600">Pages Est.</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{templateStyle}</div>
                <div className="text-sm text-gray-600">Template</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">PDF</div>
                <div className="text-sm text-gray-600">Format</div>
              </div>
            </div>
          </div>
        )}

        {/* Preview Modal */}
        <AnimatePresence>
          {previewMode && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
              onClick={() => setPreviewMode(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-900">Report Preview</h3>
                  <button
                    onClick={() => setPreviewMode(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                  <div className="bg-gray-100 p-8 rounded-lg">
                    <div className="bg-white shadow-lg rounded-lg p-8 max-w-2xl mx-auto">
                      {/* Preview content */}
                      <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Report Card Preview</h2>
                        <p className="text-gray-600">Student: {selectedStudents[0]?.studentName}</p>
                      </div>

                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium">Class:</span> {selectedStudents[0]?.class}
                          </div>
                          <div>
                            <span className="font-medium">Section:</span> {selectedStudents[0]?.section}
                          </div>
                          <div>
                            <span className="font-medium">Roll Number:</span> {selectedStudents[0]?.rollNumber}
                          </div>
                          <div>
                            <span className="font-medium">Template:</span> {templateStyle}
                          </div>
                        </div>

                        <div className="border-t pt-4">
                          <p className="text-sm text-gray-600 text-center">
                            This is a preview. The actual report will contain complete academic data, grades, and assessments.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hidden Print Component */}
        <div style={{ display: 'none' }}>
          <div ref={componentPDF}>
            {/* Report content for printing */}
            {Array.isArray(reportData) ? (
              reportData.map((report, index) => (
                <div key={index} className={index > 0 ? 'page-break' : ''}>
                  {/* Individual report card content */}
                </div>
              ))
            ) : (
              <div>
                {/* Single report card content */}
              </div>
            )}
          </div>
        </div>

        {/* Empty State */}
        {!selectedClass && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <FiFileText className="mx-auto text-6xl text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Select Class and Section</h3>
            <p className="text-gray-500">Choose a class and section to start generating report cards</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportGenerationSystem;
