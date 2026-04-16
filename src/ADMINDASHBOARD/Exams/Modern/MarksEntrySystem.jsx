import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiSave,
  FiUpload,
  FiDownload,
  FiUsers,
  FiBookOpen,
  FiCheckCircle,
  FiAlertCircle,
  FiEdit3,
  FiTrash2,
  FiFilter,
  FiSearch,
  FiRefreshCw,
  FiGrid,
  FiList,
  FiPlus,
  FiX,
  FiCheck,
  FiFile,
  FiFileText
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useStateContext } from '../../../contexts/ContextProvider';
import { getAdminRouteExams, ActiveStudents } from '../../../Network/AdminApi';
import { getApiUrl } from '../../../utils/apiUtils';
import axios from 'axios';
import * as XLSX from 'xlsx';

const MarksEntrySystem = () => {
  const { currentColor, setIsLoader, screenSize } = useStateContext();
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState({});
  const [validationErrors, setValidationErrors] = useState({});
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [viewMode, setViewMode] = useState('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [bulkMarks, setBulkMarks] = useState('');
  const [showBulkEntry, setShowBulkEntry] = useState(false);
  const [saveStatus, setSaveStatus] = useState({});
  const [autoSave, setAutoSave] = useState(true);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [uploadedData, setUploadedData] = useState([]);
  const fileInputRef = useRef(null);

  const isMobile = screenSize <= 768;
  const session = JSON.parse(localStorage.getItem("session"));

  useEffect(() => {
    fetchExams();
  }, []);

  useEffect(() => {
    if (selectedExam) {
      fetchStudents();
    }
  }, [selectedExam]);

  const fetchExams = async () => {
    try {
      setIsLoader(true);
      const response = await getAdminRouteExams();
      if (response?.success) {
        setExams(response.exams || []);
      }
    } catch (error) {
      console.error('Error fetching exams:', error);
      toast.error('Failed to fetch exams');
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
          student => 
            selectedExam.classNames?.includes(student.class) &&
            selectedExam.sections?.includes(student.section)
        );
        setStudents(filteredStudents);
        
        // Initialize marks object
        const initialMarks = {};
        filteredStudents.forEach(student => {
          initialMarks[student.studentId] = {};
        });
        setMarks(initialMarks);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Failed to fetch students');
    } finally {
      setIsLoader(false);
    }
  };

  const validateMarks = (studentId, assessmentName, value) => {
    const errors = { ...validationErrors };
    const key = `${studentId}-${assessmentName}`;
    
    if (value === '') {
      delete errors[key];
    } else {
      const numValue = parseFloat(value);
      if (isNaN(numValue) || numValue < 0 || numValue > 100) {
        errors[key] = 'Marks must be between 0 and 100';
      } else {
        delete errors[key];
      }
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleMarksChange = (studentId, assessmentName, value) => {
    const newMarks = {
      ...marks,
      [studentId]: {
        ...marks[studentId],
        [assessmentName]: value
      }
    };
    setMarks(newMarks);
    
    validateMarks(studentId, assessmentName, value);
    
    if (autoSave && value !== '') {
      debounceAutoSave(studentId, assessmentName, value);
    }
  };

  const debounceAutoSave = useCallback(
    debounce((studentId, assessmentName, value) => {
      saveIndividualMark(studentId, assessmentName, value);
    }, 2000),
    []
  );

  const saveIndividualMark = async (studentId, assessmentName, value) => {
    try {
      const student = students.find(s => s.studentId === studentId);
      if (!student) return;

      const payload = {
        examId: selectedExam._id,
        studentsMarks: [{
          studentId,
          className: student.class,
          section: student.section,
          marks: [{
            subjectName: selectedSubject.name,
            assessments: [{
              assessmentName,
              marksObtained: value
            }]
          }]
        }]
      };

      await axios.post(getApiUrl('marks/marksbulkupload'), payload);
      
      setSaveStatus(prev => ({
        ...prev,
        [`${studentId}-${assessmentName}`]: 'saved'
      }));
      
      setTimeout(() => {
        setSaveStatus(prev => {
          const newStatus = { ...prev };
          delete newStatus[`${studentId}-${assessmentName}`];
          return newStatus;
        });
      }, 2000);
      
    } catch (error) {
      console.error('Auto-save error:', error);
      setSaveStatus(prev => ({
        ...prev,
        [`${studentId}-${assessmentName}`]: 'error'
      }));
    }
  };

  const handleBulkSave = async () => {
    if (Object.keys(validationErrors).length > 0) {
      toast.error('Please fix validation errors before saving');
      return;
    }

    try {
      setIsLoader(true);
      const studentsMarks = [];

      Object.entries(marks).forEach(([studentId, studentMarks]) => {
        const student = students.find(s => s.studentId === studentId);
        if (!student) return;

        const assessmentsData = [];
        Object.entries(studentMarks).forEach(([assessmentName, marksObtained]) => {
          if (marksObtained !== '' && marksObtained !== undefined) {
            assessmentsData.push({
              assessmentName,
              marksObtained: parseFloat(marksObtained)
            });
          }
        });

        if (assessmentsData.length > 0) {
          studentsMarks.push({
            studentId,
            className: student.class,
            section: student.section,
            marks: [{
              subjectName: selectedSubject.name,
              assessments: assessmentsData
            }]
          });
        }
      });

      if (studentsMarks.length === 0) {
        toast.warning('No marks to save');
        return;
      }

      const payload = {
        examId: selectedExam._id,
        studentsMarks
      };

      await axios.post(getApiUrl('marks/marksbulkupload'), payload);
      toast.success(`Marks saved for ${studentsMarks.length} students`);
      
    } catch (error) {
      console.error('Error saving marks:', error);
      toast.error('Failed to save marks');
    } finally {
      setIsLoader(false);
    }
  };

  const handleBulkMarksApply = () => {
    if (!bulkMarks || !selectedStudents.length) {
      toast.warning('Please enter marks and select students');
      return;
    }

    const value = parseFloat(bulkMarks);
    if (isNaN(value) || value < 0 || value > 100) {
      toast.error('Please enter valid marks (0-100)');
      return;
    }

    const newMarks = { ...marks };
    selectedStudents.forEach(studentId => {
      if (!newMarks[studentId]) newMarks[studentId] = {};
      newMarks[studentId][selectedAssessment] = bulkMarks;
    });

    setMarks(newMarks);
    setBulkMarks('');
    setSelectedStudents([]);
    setShowBulkEntry(false);
    toast.success(`Marks applied to ${selectedStudents.length} students`);
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.rollNumber?.toString().includes(searchTerm);
    
    const matchesFilter = filterStatus === 'all' || 
      (filterStatus === 'completed' && marks[student.studentId]?.[selectedAssessment]) ||
      (filterStatus === 'pending' && !marks[student.studentId]?.[selectedAssessment]);
    
    return matchesSearch && matchesFilter;
  });

  const getMarkStatus = (studentId, assessmentName) => {
    const key = `${studentId}-${assessmentName}`;
    if (saveStatus[key] === 'saved') return 'saved';
    if (saveStatus[key] === 'error') return 'error';
    if (validationErrors[key]) return 'invalid';
    if (marks[studentId]?.[assessmentName]) return 'entered';
    return 'empty';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'saved': return <FiCheckCircle className="w-4 h-4 text-green-500" />;
      case 'error': return <FiAlertCircle className="w-4 h-4 text-red-500" />;
      case 'invalid': return <FiAlertCircle className="w-4 h-4 text-orange-500" />;
      case 'entered': return <FiEdit3 className="w-4 h-4 text-blue-500" />;
      default: return null;
    }
  };

  // Utility function for debouncing
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // File upload functionality
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        setUploadedData(jsonData);
        setShowFileUpload(true);
        toast.success(`Loaded ${jsonData.length} records from file`);
      } catch (error) {
        toast.error('Error reading file. Please check the format.');
        console.error('File upload error:', error);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const processUploadedMarks = async () => {
    if (!uploadedData.length || !selectedExam || !selectedSubject || !selectedAssessment) {
      toast.error('Please select exam, subject, and assessment first');
      return;
    }

    try {
      setIsLoader(true);
      const studentsMarks = [];
      let processedCount = 0;
      let errorCount = 0;

      uploadedData.forEach(row => {
        const studentId = row.studentId || row.StudentID || row.student_id;
        const marksValue = row.marks || row.Marks || row.score || row.Score;

        if (!studentId || marksValue === undefined) {
          errorCount++;
          return;
        }

        const student = students.find(s => s.studentId === studentId);
        if (!student) {
          errorCount++;
          return;
        }

        const numMarks = parseFloat(marksValue);
        if (isNaN(numMarks) || numMarks < 0 || numMarks > 100) {
          errorCount++;
          return;
        }

        studentsMarks.push({
          studentId,
          className: student.class,
          section: student.section,
          marks: [{
            subjectName: selectedSubject.name,
            assessments: [{
              assessmentName: selectedAssessment,
              marksObtained: marksValue.toString()
            }]
          }]
        });
        processedCount++;
      });

      if (studentsMarks.length === 0) {
        toast.error('No valid records found to process');
        return;
      }

      const payload = {
        examId: selectedExam._id,
        studentsMarks
      };

      await axios.post(getApiUrl('marks/marksbulkupload'), payload);

      // Update local marks state
      const newMarks = { ...marks };
      studentsMarks.forEach(studentMark => {
        if (!newMarks[studentMark.studentId]) newMarks[studentMark.studentId] = {};
        newMarks[studentMark.studentId][selectedAssessment] = studentMark.marks[0].assessments[0].marksObtained;
      });
      setMarks(newMarks);

      toast.success(`Successfully uploaded marks for ${processedCount} students${errorCount > 0 ? `. ${errorCount} records had errors.` : ''}`);
      setShowFileUpload(false);
      setUploadedData([]);

    } catch (error) {
      console.error('Bulk upload error:', error);
      toast.error('Failed to upload marks. Please try again.');
    } finally {
      setIsLoader(false);
    }
  };

  const downloadTemplate = () => {
    if (!students.length) {
      toast.warning('Please select an exam first to generate template');
      return;
    }

    const templateData = students.map(student => ({
      studentId: student.studentId,
      studentName: student.studentName,
      rollNumber: student.rollNumber,
      class: student.class,
      section: student.section,
      marks: '' // Empty field for marks entry
    }));

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Marks Template');

    const fileName = `marks_template_${selectedExam?.name || 'exam'}_${selectedSubject?.name || 'subject'}.xlsx`;
    XLSX.writeFile(workbook, fileName);

    toast.success('Template downloaded successfully');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Marks Entry System</h1>
          <p className="text-gray-600">Enter and manage student marks efficiently</p>
        </div>

        {/* Selection Panel */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Exam</label>
              <select
                value={selectedExam?._id || ''}
                onChange={(e) => {
                  const exam = exams.find(ex => ex._id === e.target.value);
                  setSelectedExam(exam);
                  setSelectedSubject(null);
                  setSelectedAssessment(null);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Choose an exam...</option>
                {exams.map(exam => (
                  <option key={exam._id} value={exam._id}>
                    {exam.name} - {exam.classNames?.join(', ')}
                  </option>
                ))}
              </select>
            </div>

            {selectedExam && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Subject</label>
                <select
                  value={selectedSubject?.name || ''}
                  onChange={(e) => {
                    const subject = selectedExam.subjects?.find(sub => sub.name === e.target.value);
                    setSelectedSubject(subject);
                    setSelectedAssessment(null);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Choose a subject...</option>
                  {selectedExam.subjects?.map(subject => (
                    <option key={subject.name} value={subject.name}>
                      {subject.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {selectedSubject && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Assessment</label>
                <select
                  value={selectedAssessment || ''}
                  onChange={(e) => setSelectedAssessment(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Choose an assessment...</option>
                  {selectedSubject.assessments?.map(assessment => (
                    <option key={assessment.name} value={assessment.name}>
                      {assessment.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Controls and Stats */}
        {selectedExam && selectedSubject && selectedAssessment && (
          <>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                <div className="flex flex-col sm:flex-row gap-4 flex-1">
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

                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All Students</option>
                    <option value="completed">Marks Entered</option>
                    <option value="pending">Pending</option>
                  </select>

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
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={autoSave}
                      onChange={(e) => setAutoSave(e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    Auto-save
                  </label>

                  <button
                    onClick={() => setShowBulkEntry(!showBulkEntry)}
                    className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <FiPlus className="mr-2" />
                    Bulk Entry
                  </button>

                  <button
                    onClick={downloadTemplate}
                    className="flex items-center px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                  >
                    <FiDownload className="mr-2" />
                    Template
                  </button>

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors"
                  >
                    <FiUpload className="mr-2" />
                    Upload File
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileUpload}
                    className="hidden"
                  />

                  <button
                    onClick={handleBulkSave}
                    style={{ backgroundColor: currentColor }}
                    className="flex items-center px-6 py-2 text-white rounded-lg hover:opacity-90 transition-opacity"
                  >
                    <FiSave className="mr-2" />
                    Save All
                  </button>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-200">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{filteredStudents.length}</div>
                  <div className="text-sm text-gray-600">Total Students</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {filteredStudents.filter(s => marks[s.studentId]?.[selectedAssessment]).length}
                  </div>
                  <div className="text-sm text-gray-600">Completed</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {filteredStudents.filter(s => !marks[s.studentId]?.[selectedAssessment]).length}
                  </div>
                  <div className="text-sm text-gray-600">Pending</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {Object.keys(validationErrors).length}
                  </div>
                  <div className="text-sm text-gray-600">Errors</div>
                </div>
              </div>
            </div>

            {/* Bulk Entry Panel */}
            <AnimatePresence>
              {showBulkEntry && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6 overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-blue-900">Bulk Marks Entry</h3>
                    <button
                      onClick={() => setShowBulkEntry(false)}
                      className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-blue-900 mb-2">Enter Marks</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={bulkMarks}
                        onChange={(e) => setBulkMarks(e.target.value)}
                        placeholder="Enter marks (0-100)"
                        className="w-full px-3 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-blue-900 mb-2">Selected Students</label>
                      <div className="text-sm text-blue-700">
                        {selectedStudents.length} student(s) selected
                      </div>
                    </div>

                    <div className="flex items-end">
                      <button
                        onClick={handleBulkMarksApply}
                        disabled={!bulkMarks || selectedStudents.length === 0}
                        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                      >
                        Apply to Selected
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* File Upload Panel */}
            <AnimatePresence>
              {showFileUpload && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-purple-50 border border-purple-200 rounded-xl p-6 mb-6 overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-purple-900">File Upload Preview</h3>
                    <button
                      onClick={() => setShowFileUpload(false)}
                      className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mb-4">
                    <p className="text-sm text-purple-700 mb-2">
                      Found {uploadedData.length} records. Please review before processing:
                    </p>

                    {uploadedData.length > 0 && (
                      <div className="bg-white rounded-lg border border-purple-200 max-h-64 overflow-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-purple-100">
                            <tr>
                              {Object.keys(uploadedData[0]).map(key => (
                                <th key={key} className="px-3 py-2 text-left text-purple-900 font-medium">
                                  {key}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {uploadedData.slice(0, 5).map((row, index) => (
                              <tr key={index} className="border-t border-purple-100">
                                {Object.values(row).map((value, i) => (
                                  <td key={i} className="px-3 py-2 text-gray-700">
                                    {value}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {uploadedData.length > 5 && (
                          <div className="px-3 py-2 text-sm text-purple-600 bg-purple-50 border-t border-purple-100">
                            ... and {uploadedData.length - 5} more records
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-sm text-purple-700">
                      <p><strong>Expected columns:</strong> studentId, marks</p>
                      <p><strong>Optional columns:</strong> studentName, rollNumber, class, section</p>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => {
                          setShowFileUpload(false);
                          setUploadedData([]);
                        }}
                        className="px-4 py-2 text-purple-600 border border-purple-300 rounded-lg hover:bg-purple-100 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={processUploadedMarks}
                        className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                      >
                        Process Upload
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Students Marks Entry */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {selectedSubject.name} - {selectedAssessment}
                  </h3>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={selectedStudents.length === filteredStudents.length && filteredStudents.length > 0}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedStudents(filteredStudents.map(s => s.studentId));
                          } else {
                            setSelectedStudents([]);
                          }
                        }}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      Select All
                    </label>
                  </div>
                </div>
              </div>

              {viewMode === 'grid' ? (
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredStudents.map((student) => {
                    const status = getMarkStatus(student.studentId, selectedAssessment);
                    const hasError = validationErrors[`${student.studentId}-${selectedAssessment}`];

                    return (
                      <motion.div
                        key={student.studentId}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`
                          p-4 border rounded-lg transition-all duration-200 hover:shadow-md
                          ${hasError ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white'}
                          ${selectedStudents.includes(student.studentId) ? 'ring-2 ring-blue-500' : ''}
                        `}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={selectedStudents.includes(student.studentId)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedStudents([...selectedStudents, student.studentId]);
                                } else {
                                  setSelectedStudents(selectedStudents.filter(id => id !== student.studentId));
                                }
                              }}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium text-blue-600">
                              {student.studentName?.charAt(0)?.toUpperCase() || '?'}
                            </div>
                          </div>
                          {getStatusIcon(status)}
                        </div>

                        <div className="mb-3">
                          <h4 className="font-medium text-gray-900 text-sm mb-1">{student.studentName}</h4>
                          <p className="text-xs text-gray-600">Roll: {student.rollNumber}</p>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">Marks</label>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={marks[student.studentId]?.[selectedAssessment] || ''}
                            onChange={(e) => handleMarksChange(student.studentId, selectedAssessment, e.target.value)}
                            placeholder="0-100"
                            className={`
                              w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent
                              ${hasError ? 'border-red-300' : 'border-gray-300'}
                            `}
                          />
                          {hasError && (
                            <p className="text-xs text-red-600 mt-1">{hasError}</p>
                          )}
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
                          <input
                            type="checkbox"
                            checked={selectedStudents.length === filteredStudents.length && filteredStudents.length > 0}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedStudents(filteredStudents.map(s => s.studentId));
                              } else {
                                setSelectedStudents([]);
                              }
                            }}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Roll Number</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Marks</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredStudents.map((student) => {
                        const status = getMarkStatus(student.studentId, selectedAssessment);
                        const hasError = validationErrors[`${student.studentId}-${selectedAssessment}`];

                        return (
                          <tr
                            key={student.studentId}
                            className={`
                              hover:bg-gray-50 transition-colors
                              ${selectedStudents.includes(student.studentId) ? 'bg-blue-50' : ''}
                              ${hasError ? 'bg-red-50' : ''}
                            `}
                          >
                            <td className="px-6 py-4 whitespace-nowrap">
                              <input
                                type="checkbox"
                                checked={selectedStudents.includes(student.studentId)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedStudents([...selectedStudents, student.studentId]);
                                  } else {
                                    setSelectedStudents(selectedStudents.filter(id => id !== student.studentId));
                                  }
                                }}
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
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="w-24">
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  value={marks[student.studentId]?.[selectedAssessment] || ''}
                                  onChange={(e) => handleMarksChange(student.studentId, selectedAssessment, e.target.value)}
                                  placeholder="0-100"
                                  className={`
                                    w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent
                                    ${hasError ? 'border-red-300' : 'border-gray-300'}
                                  `}
                                />
                                {hasError && (
                                  <p className="text-xs text-red-600 mt-1">{hasError}</p>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                {getStatusIcon(status)}
                                <span className="ml-2 text-sm text-gray-600 capitalize">{status}</span>
                              </div>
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
                    {searchTerm ? 'Try adjusting your search term' : 'No students available for this exam'}
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {!selectedExam && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <FiBookOpen className="mx-auto text-6xl text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Select an Exam to Begin</h3>
            <p className="text-gray-500">Choose an exam, subject, and assessment to start entering marks</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MarksEntrySystem;
