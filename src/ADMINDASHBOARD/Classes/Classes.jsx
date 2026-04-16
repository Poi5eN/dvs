import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useStateContext } from "../../contexts/ContextProvider";
import { motion, AnimatePresence } from "framer-motion";
import { FaEdit } from "react-icons/fa";
import { AdminGetAllClasses, createClass, deleteClassebyID } from "../../Network/AdminApi";
import Table from "../../Dynamic/Table";
import Modal from "../../Dynamic/Modal";
import { ReactSelect } from "../../Dynamic/ReactSelect/ReactSelect";
import { ReactInput } from "../../Dynamic/ReactInput/ReactInput";
import { Link } from "react-router-dom";
import Button from "../../Dynamic/utils/Button";
import PageHeaderWithBreadcrumb from "../../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../../Dynamic/BreadcrumbList";
import { FiEdit3, FiTrash2, FiPlus, FiDownload, FiFilter, FiSearch, FiRefreshCw, FiBookOpen, FiUsers, FiLayers, FiGrid } from 'react-icons/fi';
import { BsFileEarmarkPdf, BsFileEarmarkExcel, BsClipboardData, BsBook, BsCollection, BsPeople } from 'react-icons/bs';
import { MdClass, MdSubject, MdGroup, MdEdit, MdDelete, MdAdd, MdFilterList, MdSearch, MdRefresh, MdDownload } from 'react-icons/md';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

function Classes() {
  const { currentColor, setIsLoader } = useStateContext();
  const [formData, setFormData] = useState({
    className: "NUR",
    subjects: ["HINDI", "ENGLISH", "MATHS"],
    sections: ["A"],
  });
  const [submittedData, setSubmittedData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    className: '',
    hasSubjects: '',
    hasSections: ''
  });

  const toggleModal = () => {
    setIsOpen(!isOpen);
  };

  // Export functionality
  const exportToExcel = () => {
    const dataToExport = filteredData.map((classData, index) => ({
      'S.No': index + 1,
      'Class Name': classData.className,
      'Sections': classData.sections?.join(', ') || '',
      'Subjects': classData.subjects?.join(', ') || '',
      'Total Sections': classData.sections?.length || 0,
      'Total Subjects': classData.subjects?.length || 0
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Classes');
    XLSX.writeFile(wb, `Classes_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Excel file downloaded successfully!');
  };

  const exportToPDF = () => {
    const doc = new jsPDF();

    // Add title
    doc.setFontSize(20);
    doc.text('Classes Report', 14, 22);

    // Add date
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 32);

    // Prepare table data
    const tableData = filteredData.map((classData, index) => [
      index + 1,
      classData.className,
      classData.sections?.join(', ') || '',
      classData.subjects?.join(', ') || '',
      classData.sections?.length || 0,
      classData.subjects?.length || 0
    ]);

    // Add table
    doc.autoTable({
      head: [['S.No', 'Class', 'Sections', 'Subjects', 'Sec Count', 'Sub Count']],
      body: tableData,
      startY: 40,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [41, 128, 185] }
    });

    doc.save(`Classes_${new Date().toISOString().split('T')[0]}.pdf`);
    toast.success('PDF file downloaded successfully!');
  };

  // Filter and search logic
  const applyFilters = () => {
    let filtered = [...submittedData];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(classData =>
        classData.className?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        classData.subjects?.some(subject =>
          subject.toLowerCase().includes(searchTerm.toLowerCase())
        ) ||
        classData.sections?.some(section =>
          section.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    // Class name filter
    if (filters.className) {
      filtered = filtered.filter(classData =>
        classData.className === filters.className
      );
    }

    // Has subjects filter
    if (filters.hasSubjects) {
      if (filters.hasSubjects === 'yes') {
        filtered = filtered.filter(classData =>
          classData.subjects && classData.subjects.length > 0
        );
      } else if (filters.hasSubjects === 'no') {
        filtered = filtered.filter(classData =>
          !classData.subjects || classData.subjects.length === 0
        );
      }
    }

    // Has sections filter
    if (filters.hasSections) {
      if (filters.hasSections === 'yes') {
        filtered = filtered.filter(classData =>
          classData.sections && classData.sections.length > 0
        );
      } else if (filters.hasSections === 'no') {
        filtered = filtered.filter(classData =>
          !classData.sections || classData.sections.length === 0
        );
      }
    }

    setFilteredData(filtered);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setFilters({
      className: '',
      hasSubjects: '',
      hasSections: ''
    });
    setFilteredData(submittedData);
  };


  const getclasses = async () => {
    setIsLoader(true)
    try {

      const response = await AdminGetAllClasses()
      if (response?.success) {

        setSubmittedData(response?.classes);
        setFilteredData(response?.classes);
      }
      else {
        toast.error(response?.error)
      }

    } catch (error) {
      console.log("error", error)
    }
    finally {
      setIsLoader(false)
    }
  };

  useEffect(() => {
    getclasses()
  }, [])

  // Apply filters when search term or filters change
  useEffect(() => {
    applyFilters();
  }, [searchTerm, filters, submittedData]);


  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData(() => ({
      ...formData,
      [name]: value,
    }));
  };

  const handleSubmit = async () => {
    try {
      setIsLoader(true)

      // Ensure subjects and sections are arrays before converting to strings
      const formattedFormData = {
        ...formData,
        subjects: Array.isArray(formData.subjects)
          ? formData.subjects.join(",")
          : formData.subjects,
        sections: Array.isArray(formData.sections)
          ? formData.sections.join(",")
          : formData.sections,
      };

      const response = await createClass(formattedFormData)
    
      if (response?.success) {
        setIsLoader(false)
        toast.success(response?.message)
        setIsOpen(false);
        getclasses()
      }
      else{
        toast.error(response?.message)
      }

    } catch (error) {
      console.error("Error:", error);

    }
    finally {
      setIsLoader(false)
    }
  };

  const handleDelete = async (classId) => {
    try {
      const response = await deleteClassebyID(classId);
      if (response?.success) {
        toast.success(response?.message);
        getclasses()
      } else {
        toast.error(response?.message);
      }
    } catch (error) {
      console.log("error", error);
    }
  };

  const THEAD = [
    { id: "SN", label: "S No.", width: "5" },
    { id: "class", label: "Class", width: "7" },
    { id: "section", label: "section", width: "7" },
    { id: "subject", label: "Subject" },
    { id: "action", label: "Action" },
  ];
 
  const tBody = filteredData.map((val, ind) => ({
    SN: ind + 1,
    class: (
      <div className="flex items-center space-x-2">
        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
          {val?.className?.charAt(0)}
        </div>
        <div>
          <span className="font-semibold text-gray-900">{val?.className}</span>
          <div className="text-xs text-gray-500">Class {val?.className}</div>
        </div>
      </div>
    ),
    section: (
      <div className="flex flex-wrap gap-1">
        {val.sections?.map((item, index) => (
          <span
            key={index}
            className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium"
          >
            {item}
          </span>
        ))}
        <div className="text-xs text-gray-500 mt-1">
          {val.sections?.length || 0} section(s)
        </div>
      </div>
    ),
    subject: (
      <div className="space-y-1">
        <div className="flex flex-wrap gap-1">
          {val.subjects?.slice(0, 3).map((item, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium"
            >
              {item}
            </span>
          ))}
          {val.subjects?.length > 3 && (
            <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
              +{val.subjects.length - 3} more
            </span>
          )}
        </div>
        <div className="text-xs text-gray-500">
          {val.subjects?.length || 0} subject(s)
        </div>
      </div>
    ),
    action: (
      <div className="flex items-center space-x-2">
        <Link to={`/admin/classes/edit-classes/${val?.classId}`}>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Edit Class"
          >
            <FiEdit3 className="text-lg" />
          </motion.button>
        </Link>
        {/* <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => handleDelete(val?.classId)}
          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          title="Delete Class"
        >
          <FiTrash2 className="text-lg" />
        </motion.button> */}
      </div>
    ),
  }));
  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeaderWithBreadcrumb breadcrumbItems={BreadcrumbList.admission} title="Classes Management" />

      {/* Header Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6"
      >
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={toggleModal}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <FiPlus className="text-lg" />
              <span>Add Class</span>
            </motion.button>
          </div>

          {/* Export and Filter Actions */}
          <div className="flex flex-wrap gap-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <FiFilter className="text-lg" />
              <span>Filters</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={exportToExcel}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <BsFileEarmarkExcel className="text-lg" />
              <span>Excel</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={exportToPDF}
              className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <BsFileEarmarkPdf className="text-lg" />
              <span>PDF</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => getclasses()}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              <FiRefreshCw className="text-lg" />
              <span>Refresh</span>
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Search */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search classes, subjects, sections..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Class Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Class</label>
                <select
                  value={filters.className}
                  onChange={(e) => setFilters({...filters, className: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Classes</option>
                  {[...new Set(submittedData.map(c => c.className))].map(className => (
                    <option key={className} value={className}>{className}</option>
                  ))}
                </select>
              </div>

              {/* Has Subjects Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Has Subjects</label>
                <select
                  value={filters.hasSubjects}
                  onChange={(e) => setFilters({...filters, hasSubjects: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All</option>
                  <option value="yes">With Subjects</option>
                  <option value="no">Without Subjects</option>
                </select>
              </div>

              {/* Reset Filters */}
              <div className="flex items-end">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={resetFilters}
                  className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Reset Filters
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100">Total Classes</p>
              <p className="text-3xl font-bold">{submittedData.length}</p>
            </div>
            <MdClass className="text-4xl text-blue-200" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100">Filtered Results</p>
              <p className="text-3xl font-bold">{filteredData.length}</p>
            </div>
            <FiFilter className="text-4xl text-green-200" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100">Total Sections</p>
              <p className="text-3xl font-bold">{submittedData.reduce((sum, c) => sum + (c.sections?.length || 0), 0)}</p>
            </div>
            <BsPeople className="text-4xl text-purple-200" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100">Total Subjects</p>
              <p className="text-3xl font-bold">{submittedData.reduce((sum, c) => sum + (c.subjects?.length || 0), 0)}</p>
            </div>
            <BsBook className="text-4xl text-orange-200" />
          </div>
        </motion.div>
      </div>
    
      <Modal
        setIsOpen={() => setIsOpen(false)}
        isOpen={isOpen} title={"Create Class"} maxWidth="100px">
        <div className=" px-4 py-2 text-center gap-y-3 w-full flex flex-wrap">
          {/* <div className="my-2"> */}
          <ReactSelect
            name="className"
            value={formData?.className}
            handleChange={handleFieldChange}
            label="class"
            dynamicOptions={[
              { label: "PRE NUR", value: "PRE NUR" },
              { label: "NUR", value: "NUR" },
              { label: "LKG", value: "LKG" },
              { label: "UKG", value: "UKG" },
              { label: "I", value: "I" },
              { label: "II", value: "II" },
              { label: "III", value: "III" },
              { label: "IV", value: "IV" },
              { label: "V", value: "V" },
              { label: "VI", value: "VI" },
              { label: "VII", value: "VII" },
              { label: "VIII", value: "VIII" },
              { label: "IX", value: "IX" },
              { label: "X", value: "X" },
              { label: "XI", value: "XI" },
              { label: "XII", value: "XII" },
              { label: "XI(ARTS)", value: "XI(ARTS)" },
              { label:  "XI(COMM)", value:  "XI(COMM)" },
              { label: "XI(SCI)", value: "XI(SCI)" },
              { label: "XI(SCI)-MED", value: "XI(SCI)-MED" },
              { label: "XI(SCI)-NONMED", value: "XI(SCI)-NONMED" },
              { label: "XII(ARTS)", value: "XII(ARTS)" },
              { label:  "XII(COMM)", value:  "XII(COMM)" },
              { label: "XII(SCI)", value: "XII(SCI)" },
              { label: "XII(SCI)-MED", value: "XII(SCI)-MED" },
              { label: "XII(SCI)-NONMED", value: "XII(SCI)-NONMED" },
              { label: "PASS OUT", value: "PASS OUT" },
             
       
            ]}
          />
          {/* </div> */}
        {/* <div className="my-5"> */}
        <ReactInput
            type="text"
            name="subjects"
            // required={true}
            label="Subjects"
            onChange={handleFieldChange}
            value={Array.isArray(formData.subjects)
              ? formData.subjects.join(",")
              : formData.subjects}
          />
        {/* </div> */}
          <ReactInput
            type="text"
            name="sections"
            // required={true}
            label="Sections"
            onChange={handleFieldChange}
            value={Array.isArray(formData.sections)
              ? formData.sections.join(",")
              : formData.sections}
          />
         
        </div>
        <div className="mt-2 flex justify-end m-2 gap-5  border-t border-gray-200 rounded-b dark:border-gray-600">
            <Button
              // type="submit"
              name="Submit"
              // // variant="contained"
              onClick={handleSubmit}
             
            > 

            </Button>
            <Button
           
              onClick={toggleModal}
             
              name="Cancel"
            >
              
            </Button>
          </div>
      </Modal>

      {/* Data Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200"
      >
        <Table tHead={THEAD} tBody={tBody} />
      </motion.div>
    </div>
  );
}

export default Classes;
