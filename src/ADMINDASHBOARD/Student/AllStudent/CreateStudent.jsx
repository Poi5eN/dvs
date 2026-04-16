import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "../../../Dynamic/Form/FormStyle.css";
import { useStateContext } from "../../../contexts/ContextProvider.js";
import "./MUI.css";
import NoDataFound from "../../../NoDataFound.jsx";
import { useReactToPrint } from "react-to-print";
import PrintTable from "./PrintTable";
import ExportToExcel from "./ExportToExcel";
import pdf from "../../../Icone/pdf.png";
import Table from "../../../Dynamic/Table.jsx";
import moment from "moment/moment.js";
import {
  FaEdit,
  FaEye,
  FaUsersCog,
  FaUsers,
  FaGraduationCap,
  FaFilter,
  FaDownload,
  FaPrint,
  FaPlus,
  FaSearch
} from "react-icons/fa";
import {
  FiGrid,
  FiList,
  FiFilter as FiFilterIcon,
  FiDownload as FiDownloadIcon,
  FiPrinter,
  FiUserPlus,
  FiRefreshCw,
  FiMoreVertical
} from "react-icons/fi";
import { ReactSelect } from "../../../Dynamic/ReactSelect/ReactSelect.jsx";
import Breadcrumbs from "../../../components/Breadcrumbs .jsx";
import { MdDelete, MdToggleOn, MdToggleOff } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import {
  ActiveStudents,
  AdminGetAllClasses,
  getAllStudents,
  studentsStatus,
} from "../../../Network/AdminApi.js";
import { toast } from "react-toastify";
import EditStudent from "./EditStudent.jsx";
import StudentDetails from "./StudentDetails.jsx";
import PageHeaderWithBreadcrumb from "../../../Dynamic/PageHeaderWithBreadcrumb.jsx";
import BreadcrumbList from "../../../Dynamic/BreadcrumbList.jsx";
import StudentTable from "../../../Dynamic/StudentTable.jsx";

function CreateStudent() {
  const session=JSON.parse(localStorage.getItem("session"))
  const { setIsLoader } = useStateContext();
  const [getClass, setGetClass] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null);
  const [availableSections, setAvailableSections] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [studentToEdit, setStudentToEdit] = useState(null);
  const [studentToView, setStudentToView] = useState(null);
  const navigate = useNavigate(); // Added for navigation

  // Enhanced filtering and sorting states
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name'); // 'name', 'rollNumber', 'admissionNumber', 'dateOfBirth'
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc', 'desc'
  const [genderFilter, setGenderFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ageFilter, setAgeFilter] = useState('all');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const printRef = useRef();

  // --- Data Fetching ---
  const fetchAllStudents = useCallback(async () => {
    setIsLoader(true);
    try {
      const response = await ActiveStudents(session);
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
      setIsLoader(false);
    }
  }, [setIsLoader]);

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

  // --- Enhanced Filtering Logic ---
  useEffect(() => {
    let filtered = allStudents;

    // Class and Section filters
    if (selectedClass) {
      filtered = filtered.filter((student) => student.class === selectedClass);
    }
    if (selectedSection) {
      filtered = filtered.filter(
        (student) => student.section === selectedSection
      );
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter((student) => {
        const searchLower = searchTerm.toLowerCase();
        return (
          student.studentName?.toLowerCase().includes(searchLower) ||
          student.rollNumber?.toString().includes(searchLower) ||
          student.admissionNumber?.toLowerCase().includes(searchLower) ||
          student.email?.toLowerCase().includes(searchLower) ||
          student.fatherName?.toLowerCase().includes(searchLower) ||
          student.contact?.toString().includes(searchLower)
        );
      });
    }

    // Gender filter
    if (genderFilter !== 'all') {
      filtered = filtered.filter((student) => student.gender === genderFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
      if (statusFilter === 'active') {
        filtered = filtered.filter((student) =>
          student.status !== 'deactivated' && student.status !== 'inactive'
        );
      } else {
        filtered = filtered.filter((student) =>
          student.status === 'deactivated' || student.status === 'inactive'
        );
      }
    }

    // Age filter
    if (ageFilter !== 'all') {
      filtered = filtered.filter((student) => {
        if (!student.dateOfBirth) return false;
        const age = moment().diff(moment(student.dateOfBirth), 'years');
        switch (ageFilter) {
          case 'under10': return age < 10;
          case '10to15': return age >= 10 && age <= 15;
          case 'over15': return age > 15;
          default: return true;
        }
      });
    }

    // Sorting
    filtered.sort((a, b) => {
      let aValue, bValue;

      switch (sortBy) {
        case 'name':
          aValue = a.studentName?.toLowerCase() || '';
          bValue = b.studentName?.toLowerCase() || '';
          break;
        case 'rollNumber':
          aValue = parseInt(a.rollNumber) || 0;
          bValue = parseInt(b.rollNumber) || 0;
          break;
        case 'admissionNumber':
          aValue = a.admissionNumber?.toLowerCase() || '';
          bValue = b.admissionNumber?.toLowerCase() || '';
          break;
        case 'dateOfBirth':
          aValue = new Date(a.dateOfBirth || 0);
          bValue = new Date(b.dateOfBirth || 0);
          break;
        default:
          aValue = a.studentName?.toLowerCase() || '';
          bValue = b.studentName?.toLowerCase() || '';
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    setFilteredData(filtered);
  }, [
    selectedClass,
    selectedSection,
    allStudents,
    searchTerm,
    sortBy,
    sortOrder,
    genderFilter,
    statusFilter,
    ageFilter
  ]);

  // --- Event Handlers ---
  const handleToggleStatus = async (studentId, currentStatus) => {
    const action = currentStatus === "active" ? "deactivate" : "activate";
    if (!window.confirm(`Are you sure you want to ${action} this student?`)) {
      return;
    }
    setIsLoader(true);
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
      setIsLoader(false);
    }
  };

  const handleClassChange = (e) => {
    const selectedClassName = e.target.value;
    setSelectedClass(selectedClassName);
    const selectedClassObj = getClass?.find(
      (cls) => cls.className === selectedClassName
    );
    if (selectedClassObj) {
      setAvailableSections(selectedClassObj.sections);
    } else {
      setAvailableSections([]);
    }
  };
  const handleSectionChange = (e) => {
    setSelectedSection(e.target.value);
  };
  // const handlePrint = useReactToPrint({
  //   content: () => printRef.current,
  //   pageStyle: `@media print { @page { size: A4 landscape; margin: 15mm; } body { font-family: Arial, sans-serif; -webkit-print-color-adjust: exact; } .page { page-break-after: always; } .print-header { font-size: 20px; font-weight: bold; text-align: center; margin-bottom: 10px; } .print-table { width: 100%; border-collapse: collapse; } .print-table th, .print-table td { border: 1px solid black; padding: 5px; text-align: left; } .print-table th { background-color: #f2f2f2; } }`,
  // });
  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    pageStyle: `@media print { @page { size: A4 landscape; margin: 15mm; } body { font-family: Arial, sans-serif; -webkit-print-color-adjust: exact; } .page { page-break-after: always; } .print-header { font-size: 20px; font-weight: bold; text-align: center; margin-bottom: 10px; } .print-table { width: 100%; border-collapse: collapse; } .print-table th, .print-table td { border: 1px solid black; padding: 5px; text-align: left; } .print-table th { background-color: #f2f2f2; } }`,
  });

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

  const THEAD = [
    { id: "SN", label: "S No.", width: "2%" },
    { id: "photo", label: "Photo", width: "7", width: "2%" },
    { id: "admissionNo", label: "Adm No", width: "2%" },
    { id: "name", label: "Name", width: "10%" },
    // { id: "email", label: "Email", width: "10%" },
    { id: "fatherName", label: "F Name" },
    { id: "class", label: "Class" },
    { id: "dateOfBirth", label: "DOB" },
    { id: "contact", label: "Contact" },
    // { id: "gender", label: "Gender" },
    { id: "address", label: "Address" },
    { id: "action", label: "Action" },
  ];

  
//   const tBody = filteredData?.map((student, ind) => ({
//   SN: <span className="">{ind + 1}</span>,

//   photo: (
//     <img
//       src={
//         student?.studentImage?.url ||
//         "https://via.placeholder.com/40?text=No+Img"
//       }
//       alt="student"
//       className="w-6 h-6 object-cover rounded-md mx-auto"
//     />
//   ),

//   admissionNo: (
//     <span className="uppercase text-indigo-700 font-semibold ">
//       {student.admissionNumber || "N/A"}
//     </span>
//   ),

//   // name: (student.studentName) || "N/A",
//   name: <span className="uppercase  text-deep-purple-500">{student.studentName || "N/A"}</span>,

//   email: <span className="uppercase text-blue-400">{student.email || "N/A"}</span>,

//   fatherName: (
//     <span className="uppercase ">{student.fatherName || "N/A"}</span>
//   ),

//   class: (
//     <span className="uppercase ">
//       {student.class || "N/A"} - {student?.section || "N/A"}
//     </span>
//   ),

//   dateOfBirth: (
//     <span className="uppercase  text-deep-purple-700">
//       {student.dateOfBirth
//         ? moment(student.dateOfBirth).format("DD-MMM-YYYY")
//         : "N/A"}
//     </span>
//   ),

//   contact: <span className="text-cyan-800">{student.contact || "N/A"}</span>,

//   gender: <span className={` ${student.gender==="Male"?"text-blue-800":"text-pink-800"}`}>{student.gender || "N/A"}</span>,

//   action: (
//     <div className="flex justify-center items-center gap-3">
//       <button
//         title="View Details"
//         onClick={() => handleViewClick(student)}
//         className="text-blue-600 hover:text-blue-800 text-lg"
//       >
//         <FaEye />
//       </button>
//       <button
//         title="Edit Student"
//         onClick={() => handleEditClick(student)}
//         className="text-yellow-600 hover:text-yellow-800 text-lg"
//       >
//         <FaEdit />
//       </button>
//       <button
//         onClick={() => handleToggleStatus(student?.studentId, student.status)}
//         title="Deactivate"
//         className="p-1 rounded-full text-2xl text-red-600 hover:text-red-800"
//       >
//         <MdDelete />
//       </button>
//     </div>
//   ),

//   rowClassName:
//     student.status === "deactivated" || student.status === "inactive"
//       ? "bg-gray-100 opacity-80"
//       : "",
// }));


  const tBody = filteredData?.map((student, ind) => ({
    SN: ind + 1,
    photo: (
      <img
        src={
          student?.studentImage?.url ||
          "https://via.placeholder.com/40?text=No+Img"
        }
        alt="student"
        className="w-6 h-6 object-cover rounded-md mx-auto"
      />
    ),
    admissionNo: (
      // <span className="text-indigo-700 font-semibold">
        (student.admissionNumber) || "N/A"
      // </span>
    ),
    // name: student.studentName || "N/A",
     name: (
    <span className="text-cyan-800 uppercase font-semibold ">
      {student.studentName || "N/A"}
    </span>
  ),
    // email: student.email || "N/A",
    fatherName: student.fatherName || "N/A",
  //   fatherName: (
  //   <span className="text-green-600 font-semibold ">
  //     {student.fatherName || "N/A"}
  //   </span>
  // ),
    class: (
      <span className="text-purple-600 font-semibold ">
        {student.class || "N/A"} - {student?.section || "N/A"}
      </span>
    ),
    dateOfBirth: <span className="text-pink-400">{student.dateOfBirth
      ? moment(student.dateOfBirth).format("DD-MMM-YYYY")
      : "N/A"}</span>,
    contact: student.contact || "N/A",
    // gender:<span className="text-indigo-500">{ student.gender || "N/A"}</span>,
    address:<span className="text-indigo-500">{ student.address || "N/A"}</span>,
  
    action: (
      <div className="flex justify-center items-center gap-3">
        <button
          title="View Details"
          onClick={() => handleViewClick(student)}
          className="text-blue-600 hover:text-blue-800 text-lg"
        >
          <FaEye />
        </button>
        <button
          title="Edit Student"
          onClick={() => handleEditClick(student)}
          className="text-yellow-600 hover:text-yellow-800 text-lg"
        >
          <FaEdit />
        </button>
        <button
          onClick={() => handleToggleStatus(student?.studentId, student.status)}
          title="Deactivate"
          className={`p-1 rounded-full text-2xl text-red-600 hover:text-red-800`}
        >
          <MdDelete />
        </button>
      </div>
    ),
    rowClassName:
      student.status === "deactivated" || student.status === "inactive"
        ? "bg-gray-100 opacity-80"
        : "",
  }));

  const dynamicOptions = getClass.map((cls) => ({
    label: cls.className,
    value: cls.className,
  }));
  const DynamicSection = availableSections?.map((item) => ({
    label: item,
    value: item,
  }));

  const BreadItem = [{ title: "All Students", link: "/admin/allstudent" }];

  if (!isEditing && !studentToView) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="min-h-screen bg-gray-50 dark:bg-gray-900"
      >
        {/* Modern Header */}
        <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
          <div className="px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center space-x-3">
                <div className="flex items-center justify-center w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-xl">
                  <FaUsers className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Students</h1>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Manage all student records</p>
                </div>
              </div>
              <div className="mt-4 sm:mt-0 flex items-center space-x-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate("/admin/create-student")}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl shadow-sm transition-colors duration-200"
                >
                  <FiUserPlus className="w-4 h-4 mr-2" />
                  Add Student
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        <div className="px-4 sm:px-6 lg:px-8 py-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
          >
            <div className="space-y-6">
              {/* Search and Quick Filters */}
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-6">
                {/* Search Bar */}
                <div className="flex-1 max-w-md">
                  <div className="relative">
                    <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search by name, roll no, admission no..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </div>

                {/* Sort Controls */}
                <div className="flex items-center space-x-3">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  >
                    <option value="name">Sort by Name</option>
                    <option value="rollNumber">Sort by Roll No</option>
                    <option value="admissionNumber">Sort by Admission No</option>
                    <option value="dateOfBirth">Sort by Age</option>
                  </select>

                  <button
                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                    className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
                  >
                    {sortOrder === 'asc' ? '↑' : '↓'}
                  </button>

                  <button
                    onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                    className="flex items-center px-3 py-2 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
                  >
                    <FaFilter className="w-4 h-4 mr-2" />
                    Filters
                  </button>
                </div>
              </div>

              {/* Basic Filters */}
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <div className="flex-1">
                  <ReactSelect
                    name="studentClass"
                    value={selectedClass}
                    handleChange={handleClassChange}
                    label="Select a Class"
                    dynamicOptions={dynamicOptions}
                  />
                </div>
                <div className="flex-1">
                  <ReactSelect
                    name="studentSection"
                    value={selectedSection}
                    handleChange={handleSectionChange}
                    label="Select a Section"
                    dynamicOptions={DynamicSection}
                  />
                </div>
              </div>

              {/* Advanced Filters */}
              <AnimatePresence>
                {showAdvancedFilters && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 space-y-4">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Advanced Filters</h4>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Gender</label>
                          <select
                            value={genderFilter}
                            onChange={(e) => setGenderFilter(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          >
                            <option value="all">All Genders</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status</label>
                          <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          >
                            <option value="all">All Status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Age Group</label>
                          <select
                            value={ageFilter}
                            onChange={(e) => setAgeFilter(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          >
                            <option value="all">All Ages</option>
                            <option value="under10">Under 10</option>
                            <option value="10to15">10-15 years</option>
                            <option value="over15">Over 15</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Showing {filteredData?.length} of {allStudents?.length} students
                        </div>

                        <button
                          onClick={() => {
                            setSearchTerm('');
                            setSortBy('name');
                            setSortOrder('asc');
                            setGenderFilter('all');
                            setStatusFilter('all');
                            setAgeFilter('all');
                            setSelectedClass(null);
                            setSelectedSection(null);
                          }}
                          className="px-3 py-1 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
                        >
                          Clear All Filters
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Stats and Actions */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                {filteredData?.length > 0 && (
                  <div className="bg-green-50 dark:bg-green-900/20 px-4 py-2 rounded-xl">
                    <span className="text-green-700 dark:text-green-400 text-sm font-semibold">
                      {filteredData?.length} Students
                    </span>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handlePrint}
                    className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors duration-200"
                    title="Print Table"
                  >
                    <FiPrinter className="w-5 h-5" />
                  </motion.button>

                  <ExportToExcel data={filteredData} fileName="Students_Report" />

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate("/admin/bulk-edit-students")}
                    className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors duration-200"
                    title="Bulk Edit Students"
                  >
                    <FaUsersCog className="w-5 h-5" />
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Content Section */}
        <div className="px-4 sm:px-6 lg:px-8 pb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {filteredData.length > 0 ? (
              <StudentTable tHead={THEAD} tBody={tBody} isSearch={true} title="Students" />
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-12">
                <NoDataFound message="No students found matching the criteria." />
              </div>
            )}
          </motion.div>
        </div>

        {/* Hidden Print Component */}
        <div className="hidden">
          <PrintTable ref={printRef} data={filteredData} itemsPerPage={1000} />
        </div>
      </motion.div>
    );
  }
  if (studentToView) {
    return <StudentDetails student={studentToView} onBack={handleCloseView} />;
  }
  if (isEditing && studentToEdit) {
    return (
      <EditStudent
        studentDetails={studentToEdit}
        onFinished={handleCloseEdit}
      />
    );
  }
  return <NoDataFound message="Loading or error state." />;
}

export default CreateStudent;

