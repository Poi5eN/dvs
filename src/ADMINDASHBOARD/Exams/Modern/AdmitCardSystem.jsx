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
  FiClock,
  FiMapPin,
  FiUser,
  FiCheckCircle,
  FiAlertCircle
} from 'react-icons/fi';
import { useReactToPrint } from 'react-to-print';
import { toast } from 'react-toastify';
import { useStateContext } from '../../../contexts/ContextProvider';
import { AdminGetAllClasses, getAdminRouteExams, ActiveStudents } from '../../../Network/AdminApi';
import moment from 'moment';

const AdmitCardSystem = () => {
  const { currentColor, setIsLoader, screenSize } = useStateContext();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [availableSections, setAvailableSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState('');
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState('');
  const [cardTemplate, setCardTemplate] = useState('modern'); // 'modern', 'classic', 'minimal'
  const [viewMode, setViewMode] = useState('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [bulkGeneration, setBulkGeneration] = useState(false);
  const [includePhoto, setIncludePhoto] = useState(true);
  const [includeInstructions, setIncludeInstructions] = useState(true);
  
  const componentPDF = useRef();
  const session = JSON.parse(localStorage.getItem("session"));
  const schoolDetails = JSON.parse(localStorage.getItem("SchoolDetails"));
  const schoolImage = sessionStorage.getItem("schoolImage");
  const isMobile = screenSize <= 768;

  useEffect(() => {
    fetchClasses();
    fetchExams();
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

  const fetchExams = async () => {
    try {
      const response = await getAdminRouteExams();
      if (response?.exams) {
        setExams(response.exams);
      }
    } catch (error) {
      console.error('Error fetching exams:', error);
      toast.error('Failed to fetch exams');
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

  const generateAdmitCard = useReactToPrint({
    content: () => componentPDF.current,
    documentTitle: `${bulkGeneration ? 'Bulk_Admit_Cards' : selectedStudents[0]?.studentName || 'Student'}_Admit_Card`,
    onAfterPrint: () => {
      toast.success('Admit card downloaded successfully');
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

  const handleGenerateAdmitCard = async () => {
    if (selectedStudents.length === 0) {
      toast.warning('Please select at least one student');
      return;
    }

    if (!selectedExam) {
      toast.warning('Please select an exam');
      return;
    }

    try {
      setIsGenerating(true);
      // Generate admit cards
      setTimeout(() => generateAdmitCard(), 500);
    } catch (error) {
      console.error('Error generating admit card:', error);
      toast.error('Failed to generate admit card');
    }
  };

  const handlePreview = () => {
    if (selectedStudents.length === 0) {
      toast.warning('Please select a student to preview');
      return;
    }

    if (!selectedExam) {
      toast.warning('Please select an exam');
      return;
    }

    setPreviewMode(true);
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

  const selectedExamData = exams.find(exam => exam._id === selectedExam);

  const cardTemplates = [
    { id: 'modern', name: 'Modern', description: 'Clean and contemporary design' },
    { id: 'classic', name: 'Classic', description: 'Traditional academic style' },
    { id: 'minimal', name: 'Minimal', description: 'Simple and focused layout' }
  ];

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'upcoming': return 'text-blue-600 bg-blue-100';
      case 'completed': return 'text-gray-600 bg-gray-100';
      default: return 'text-yellow-600 bg-yellow-100';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Admit Card System</h1>
          <p className="text-gray-600">Generate and manage student admit cards with modern templates</p>
        </div>

        {/* Configuration Panel */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Admit Card Configuration</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Exam</label>
              <select
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select Exam</option>
                {exams.map(exam => (
                  <option key={exam._id} value={exam._id}>
                    {exam.name} - {moment(exam.startDate).format('MMM DD, YYYY')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Template</label>
              <select
                value={cardTemplate}
                onChange={(e) => setCardTemplate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {cardTemplates.map(template => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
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

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={includePhoto}
                onChange={(e) => setIncludePhoto(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Include Photo</span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={includeInstructions}
                onChange={(e) => setIncludeInstructions(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Include Instructions</span>
            </label>
          </div>

          {selectedExamData && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">Selected Exam Details</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="font-medium text-blue-800">Exam:</span> {selectedExamData.name}
                </div>
                <div>
                  <span className="font-medium text-blue-800">Start Date:</span> {moment(selectedExamData.startDate).format('MMM DD, YYYY')}
                </div>
                <div>
                  <span className="font-medium text-blue-800">End Date:</span> {moment(selectedExamData.endDate).format('MMM DD, YYYY')}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Student Selection */}
        {selectedClass && selectedSection && selectedExam && (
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
                            <FiCheckCircle className="w-3 h-3 text-white" />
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
        {selectedStudents.length > 0 && selectedExam && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Generate Admit Cards</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Ready to generate {cardTemplate} admit card{selectedStudents.length > 1 ? 's' : ''} for {selectedStudents.length} student{selectedStudents.length > 1 ? 's' : ''}
                </p>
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
                  onClick={handleGenerateAdmitCard}
                  disabled={isGenerating}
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
                      Generate & Download
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{selectedStudents.length}</div>
                <div className="text-sm text-gray-600">Selected</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{selectedExamData?.subjects?.length || 0}</div>
                <div className="text-sm text-gray-600">Subjects</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{cardTemplate}</div>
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
                  <h3 className="text-lg font-semibold text-gray-900">Admit Card Preview</h3>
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
                      <div className="text-center mb-6 border-b pb-4">
                        <h2 className="text-2xl font-bold text-gray-900">ADMIT CARD</h2>
                        <p className="text-gray-600">{selectedExamData?.name}</p>
                        <p className="text-sm text-gray-500">
                          {moment(selectedExamData?.startDate).format('MMM DD, YYYY')} - {moment(selectedExamData?.endDate).format('MMM DD, YYYY')}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <div>
                            <span className="font-medium text-gray-700">Student Name:</span>
                            <div className="text-gray-900">{selectedStudents[0]?.studentName}</div>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Class:</span>
                            <div className="text-gray-900">{selectedStudents[0]?.class} - {selectedStudents[0]?.section}</div>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Roll Number:</span>
                            <div className="text-gray-900">{selectedStudents[0]?.rollNumber}</div>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Student ID:</span>
                            <div className="text-gray-900">{selectedStudents[0]?.studentId}</div>
                          </div>
                        </div>

                        {includePhoto && (
                          <div className="flex justify-center">
                            <div className="w-24 h-32 bg-gray-200 border border-gray-300 rounded flex items-center justify-center">
                              <FiUser className="w-8 h-8 text-gray-400" />
                            </div>
                          </div>
                        )}
                      </div>

                      {includeInstructions && (
                        <div className="mt-6 pt-4 border-t">
                          <h4 className="font-medium text-gray-900 mb-2">Instructions:</h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            <li>• Bring this admit card to the examination hall</li>
                            <li>• Arrive 30 minutes before the exam starts</li>
                            <li>• Carry a valid ID proof</li>
                            <li>• Mobile phones are not allowed</li>
                          </ul>
                        </div>
                      )}

                      <div className="mt-6 pt-4 border-t text-center">
                        <p className="text-xs text-gray-500">
                          This is a preview. The actual admit card will contain complete exam details and school information.
                        </p>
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
            {/* Admit card content for printing */}
            {selectedStudents.map((student, index) => (
              <div key={student.studentId} className={index > 0 ? 'page-break' : ''}>
                {/* Individual admit card content */}
              </div>
            ))}
          </div>
        </div>

        {/* Empty State */}
        {!selectedClass && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <FiFileText className="mx-auto text-6xl text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Select Class, Section and Exam</h3>
            <p className="text-gray-500">Choose a class, section and exam to start generating admit cards</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdmitCardSystem;
