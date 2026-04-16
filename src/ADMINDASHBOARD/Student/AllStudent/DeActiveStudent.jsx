import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useStateContext } from "../../../contexts/ContextProvider.js";
import { FiSearch, FiFilter, FiEye, FiEdit, FiUsers, FiUserCheck, FiToggleLeft, FiToggleRight } from "react-icons/fi";
import { BsFileEarmarkExcel, BsFilePdf } from "react-icons/bs";
import { useNavigate } from "react-router-dom";
import {
  AdminGetAllClasses,
  DeactiveStudents,
  studentsStatus,
} from "../../../Network/AdminApi.js";
import { toast } from "react-toastify";
import EditStudent from "./EditStudent.jsx";
import StudentDetails from "./StudentDetails.jsx";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";
import moment from "moment";

function DeActiveStudent() {
  const { setIsLoader } = useStateContext();
  const [getClass, setGetClass] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [studentToEdit, setStudentToEdit] = useState(null);
  const [studentToView, setStudentToView] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [sectionFilter, setSectionFilter] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);

  // Data fetching
  const fetchAllStudents = useCallback(async () => {
    setLoading(true);
    try {
      const response = await DeactiveStudents();
      if (response?.success) {
        const students = response?.students?.data?.reverse() || [];
        setAllStudents(students);
      } else {
        toast.error(response?.message || "Failed to fetch students.");
      }
    } catch (error) {
      console.error("Error fetching students:", error);
      toast.error("An error occurred while fetching students.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAllClasses = useCallback(async () => {
    try {
      const response = await AdminGetAllClasses();
      if (response?.success) {
        const classes = response.classes || [];
        setGetClass(classes);
      } else {
        toast.error(response?.message || "Failed to fetch classes.");
      }
    } catch (error) {
      console.error("Error fetching classes:", error);
      toast.error("An error occurred while fetching classes.");
    }
  }, []);

  useEffect(() => {
    fetchAllStudents();
    fetchAllClasses();
  }, [fetchAllStudents, fetchAllClasses]);

  // Filter data based on search and filters
  const filteredData = useMemo(() => {
    return allStudents.filter((student) => {
      const matchesSearch =
        student.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.admissionNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.fatherName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.contact?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesClass = !classFilter || student.class === classFilter;
      const matchesSection = !sectionFilter || student.section === sectionFilter;
      const matchesGender = !genderFilter || student.gender === genderFilter;

      return matchesSearch && matchesClass && matchesSection && matchesGender;
    });
  }, [allStudents, searchTerm, classFilter, sectionFilter, genderFilter]);

  // Get unique values for filters
  const uniqueClasses = [...new Set(allStudents.map(student => student.class).filter(Boolean))];
  const uniqueSections = [...new Set(allStudents.map(student => student.section).filter(Boolean))];
  const uniqueGenders = [...new Set(allStudents.map(student => student.gender).filter(Boolean))];

  // Stats calculations
  const stats = useMemo(() => {
    return {
      total: allStudents.length,
      filtered: filteredData.length,
      selected: selectedRows.length,
      maleCount: filteredData.filter(s => s.gender === 'Male').length,
      femaleCount: filteredData.filter(s => s.gender === 'Female').length,
    };
  }, [allStudents, filteredData, selectedRows]);

  // Export functions
  const exportToExcel = () => {
    const dataToExport = filteredData.map((student, index) => ({
      'S.No': index + 1,
      'Admission No': student.admissionNumber,
      'Student Name': student.studentName,
      'Father Name': student.fatherName,
      'Mother Name': student.motherName,
      'Gender': student.gender,
      'Email': student.email,
      'Contact': student.contact,
      'Date of Birth': moment(student.dateOfBirth).format('DD-MM-YYYY'),
      'Class': student.class,
      'Section': student.section,
      'Address': student.address,
      'Status': student.status,
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Deactive Students');
    XLSX.writeFile(wb, `Deactive_Students_${moment().format('DD-MM-YYYY')}.xlsx`);
    toast.success("Excel file downloaded successfully!");
  };

  const exportToPDF = () => {
    const doc = new jsPDF();

    // Add title
    doc.setFontSize(20);
    doc.text('Deactive Students Report', 14, 22);

    // Add date
    doc.setFontSize(12);
    doc.text(`Generated on: ${moment().format('DD-MM-YYYY HH:mm')}`, 14, 32);
    doc.text(`Total Records: ${filteredData.length}`, 14, 40);

    // Prepare table data
    const tableData = filteredData.map((student, index) => [
      index + 1,
      student.admissionNumber || 'N/A',
      student.studentName || 'N/A',
      student.fatherName || 'N/A',
      student.gender || 'N/A',
      student.class || 'N/A',
      student.contact || 'N/A',
      student.status || 'N/A',
    ]);

    // Add table
    doc.autoTable({
      head: [['S.No', 'Admission No', 'Student Name', 'Father Name', 'Gender', 'Class', 'Contact', 'Status']],
      body: tableData,
      startY: 50,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [41, 128, 185] },
    });

    doc.save(`Deactive_Students_${moment().format('DD-MM-YYYY')}.pdf`);
    toast.success("PDF file downloaded successfully!");
  };

  // Event handlers
  const handleToggleStatus = async (studentId, currentStatus) => {
    const action = currentStatus === "active" ? "deactivate" : "activate";
    if (!window.confirm(`Are you sure you want to ${action} this student?`)) {
      return;
    }
    setLoading(true);
    try {
      const response = await studentsStatus(studentId);
      if (response?.success) {
        toast.success(
          response?.message || `Student status updated successfully.`
        );
        await fetchAllStudents();
      } else {
        toast.error(response?.message || "Failed to update student status.");
      }
    } catch (error) {
      console.error("Error updating student status:", error);
      toast.error("An error occurred while updating status.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = () => {
    if (selectedRows.length === filteredData.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(filteredData.map((_, index) => index));
    }
  };

  const handleRowSelect = (index) => {
    setSelectedRows(prev =>
      prev.includes(index)
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  const handleEditClick = (student) => {
    setStudentToEdit(student);
    setIsEditing(true);
    setStudentToView(null);
  };

  const handleViewClick = (student) => {
    setStudentToView(student);
    setIsEditing(false);
  };

  const handleCloseEdit = (shouldRefetch = false) => {
    setIsEditing(false);
    setStudentToEdit(null);
    if (shouldRefetch) {
      fetchAllStudents();
    }
  };

  const handleCloseView = () => {
    setStudentToView(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (isEditing && studentToEdit) {
    return (
      <EditStudent
        studentDetails={studentToEdit}
        onFinished={handleCloseEdit}
      />
    );
  }

  if (studentToView) {
    return <StudentDetails student={studentToView} onBack={handleCloseView} />;
  }

  return (
    <div className="p-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2 text-center bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
          Deactive Students
        </h1>
        <p className="text-gray-600 dark:text-gray-400 text-center">
          Manage and reactivate deactive students
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Deactive</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
            </div>
            <FiUsers className="text-red-500 text-2xl" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Filtered Results</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.filtered}</p>
            </div>
            <FiFilter className="text-green-500 text-2xl" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Selected</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.selected}</p>
            </div>
            <FiUserCheck className="text-purple-500 text-2xl" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Male Students</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.maleCount}</p>
            </div>
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Female Students</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.femaleCount}</p>
            </div>
            <div className="w-3 h-3 bg-pink-500 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700 mb-6">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between mb-4">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, admission no, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <FiFilter />
            <span>Filters</span>
          </button>

          {/* Export Buttons */}
          <div className="flex space-x-2">
            <button
              onClick={exportToExcel}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <BsFileEarmarkExcel />
              <span>Excel</span>
            </button>
            <button
              onClick={exportToPDF}
              className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <BsFilePdf />
              <span>PDF</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-gray-200 dark:border-gray-600">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Class
              </label>
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="">All Classes</option>
                {uniqueClasses.map((cls) => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Section
              </label>
              <select
                value={sectionFilter}
                onChange={(e) => setSectionFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="">All Sections</option>
                {uniqueSections.map((section) => (
                  <option key={section} value={section}>{section}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Gender
              </label>
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="">All Genders</option>
                {uniqueGenders.map((gender) => (
                  <option key={gender} value={gender}>{gender}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Table Header */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Deactive Students ({filteredData.length})
            </h3>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedRows.length === filteredData.length && filteredData.length > 0}
                onChange={handleSelectAll}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">Select All</span>
            </label>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Select
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Photo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Admission No
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Student Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Father Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Gender
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Class
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredData.map((student, index) => (
                <tr
                  key={student._id || index}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedRows.includes(index)}
                      onChange={() => handleRowSelect(index)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <img
                      src={student.studentImage?.url || "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/No_image_available.svg/300px-No_image_available.svg.png"}
                      alt="Student"
                      className="h-10 w-10 rounded-full object-cover border-2 border-gray-200 dark:border-gray-600"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-orange-600 dark:text-orange-400">
                      {student.admissionNumber || 'N/A'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {student.studentName || 'N/A'}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {student.email || 'N/A'}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {student.fatherName || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      student.gender === 'Male'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                        : 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200'
                    }`}>
                      {student.gender || 'N/A'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {student.class ? `${student.class} - ${student.section || 'A'}` : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {student.contact || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                      Deactive
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleViewClick(student)}
                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                        title="View Details"
                      >
                        <FiEye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleEditClick(student)}
                        className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 transition-colors"
                        title="Edit"
                      >
                        <FiEdit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(student.studentId, student.status)}
                        className="text-orange-600 hover:text-orange-900 dark:text-orange-400 dark:hover:text-orange-300 transition-colors"
                        title="Activate Student"
                      >
                        {student.status === 'active' ? <FiToggleRight className="h-4 w-4" /> : <FiToggleLeft className="h-4 w-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="lg:hidden">
          {filteredData.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-gray-400 text-6xl mb-4">👥</div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No deactive students found</h3>
              <p className="text-gray-500 dark:text-gray-400">Try adjusting your search or filter criteria.</p>
            </div>
          ) : (
            <div className="p-4 space-y-4">
              {filteredData.map((student, index) => (
                <div
                  key={student._id || index}
                  className="bg-gradient-to-r from-white to-gray-50 dark:from-gray-700 dark:to-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-600 shadow-sm"
                >
                  <div className="flex items-start space-x-4">
                    <input
                      type="checkbox"
                      checked={selectedRows.includes(index)}
                      onChange={() => handleRowSelect(index)}
                      className="mt-1 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <img
                      src={student.studentImage?.url || "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/No_image_available.svg/300px-No_image_available.svg.png"}
                      alt="Student"
                      className="h-16 w-16 rounded-full object-cover border-2 border-gray-200 dark:border-gray-600"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                            {student.studentName || 'N/A'}
                          </h3>
                          <p className="text-sm text-orange-600 dark:text-orange-400 font-medium">
                            {student.admissionNumber || 'N/A'}
                          </p>
                        </div>
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                          Deactive
                        </span>
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Father:</span>
                          <p className="text-gray-900 dark:text-white font-medium">{student.fatherName || 'N/A'}</p>
                        </div>
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Class:</span>
                          <p className="text-gray-900 dark:text-white font-medium">
                            {student.class ? `${student.class} - ${student.section || 'A'}` : 'N/A'}
                          </p>
                        </div>
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Contact:</span>
                          <p className="text-gray-900 dark:text-white font-medium">{student.contact || 'N/A'}</p>
                        </div>
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Gender:</span>
                          <p className="text-gray-900 dark:text-white font-medium">{student.gender || 'N/A'}</p>
                        </div>
                      </div>

                      <div className="mt-3 flex space-x-3">
                        <button
                          onClick={() => handleViewClick(student)}
                          className="flex items-center space-x-1 px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-medium hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
                        >
                          <FiEye className="h-3 w-3" />
                          <span>View</span>
                        </button>
                        <button
                          onClick={() => handleEditClick(student)}
                          className="flex items-center space-x-1 px-3 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-lg text-sm font-medium hover:bg-green-200 dark:hover:bg-green-800 transition-colors"
                        >
                          <FiEdit className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleToggleStatus(student.studentId, student.status)}
                          className="flex items-center space-x-1 px-3 py-1 bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 rounded-lg text-sm font-medium hover:bg-orange-200 dark:hover:bg-orange-800 transition-colors"
                        >
                          <FiToggleLeft className="h-3 w-3" />
                          <span>Activate</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Empty State for Desktop */}
        {filteredData.length === 0 && (
          <div className="hidden lg:block p-8 text-center">
            <div className="text-gray-400 text-6xl mb-4">👥</div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No deactive students found</h3>
            <p className="text-gray-500 dark:text-gray-400">Try adjusting your search or filter criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default DeActiveStudent;