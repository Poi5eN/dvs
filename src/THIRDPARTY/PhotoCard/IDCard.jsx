import React, { useState, useCallback, useEffect, useRef } from "react";
import { FaEdit, FaPrint } from "react-icons/fa";
import { Modal, Box, Typography, IconButton } from "@mui/material";

import {
  thirdpartyclasses,
  thirdpartyphotorecords,
} from "../../Network/ThirdPartyApi";
import CloseIcon from "@mui/icons-material/Close";
import moment from "moment";
import { useStateContext } from "../../contexts/ContextProvider";
import EditForm from "./EditForm";
import { toast } from "react-toastify";
import { useReactToPrint } from 'react-to-print';
import PrintableIDCards from './PrintableIDCards';

function IDCard() {
  const SchoolID = localStorage.getItem("SchoolID");
  const [reRender, setReRender] = useState(false);
  const { currentColor, setIsLoader, schoolDetails } = useStateContext();
  const [getClass, setGetClass] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [availableSections, setAvailableSections] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [student, setStudent] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const componentToPrintRef = useRef(null);

  const handlePrint = useReactToPrint({
    content: () => componentToPrintRef.current,
    documentTitle: `Student_ID_Cards_${selectedClass || 'All'}_${selectedSection || 'All'}`,
    onBeforeGetContent: () => {
      setIsLoader(true);
      return Promise.resolve();
    },
    onAfterPrint: () => {
      setIsLoader(false);
      toast.info("Print job sent.");
    },
    onPrintError: (error) => {
      setIsLoader(false);
      toast.error("Error during printing. Check console.");
      console.error("Print Error:", error);
    },
    removeAfterPrint: true
  });

  const handleEditClick = useCallback((studentData) => {
    setStudent(studentData);
    setModalOpen(true);
  }, []);

  const handleClassChange = (e) => {
    const selectedClassName = e.target.value;
    setSelectedClass(selectedClassName);
    setSelectedSection("");

    if (selectedClassName === "all") {
      setAvailableSections([]);
    } else {
      const selectedClassObj = getClass?.find(
        (cls) => cls.className === selectedClassName
      );

      if (selectedClassObj) {
        setAvailableSections(selectedClassObj.sections.split(", "));
      } else {
        setAvailableSections([]);
      }
    }
  };

  const handleSectionChange = (e) => {
    setSelectedSection(e.target.value);
  };

  const Getclasses = async () => {
    if (!SchoolID) return;
    try {
      const response = await thirdpartyclasses(SchoolID);

      if (response.success) {
        let classes = response.classList;
        localStorage.setItem(
          "classes",
          JSON.stringify(classes.sort((a, b) => a - b))
        );
        setGetClass([
          { className: "all", sections: "" },
          ...classes.sort((a, b) => a - b),
        ]);
      } else {
        console.log("error", response?.message);
      }
    } catch (error) {
      console.log("error", error);
    }
  };

  const getStudent = async () => {
    if (!SchoolID) return;
    setIsLoader(true);
    try {
      let classes = selectedClass === "all" ? "" : selectedClass;

      const response = await thirdpartyphotorecords(
        SchoolID,
        classes,
        selectedSection
      );
      
      if (response.success) {
        setAllStudents(response?.data);
        setFilteredStudents(response?.data);
        setIsLoader(false);
        if (response?.data.length <= 0) {
          toast.error("No Data Found");
        }
      }
    } catch (error) {
      console.log("error", error);
      setIsLoader(false);
    }
  };

  useEffect(() => {
    Getclasses();
  }, []);

  useEffect(() => {
    if (SchoolID && selectedClass) {
      getStudent();
    } else if (!selectedClass) {
      setAllStudents([]);
      setFilteredStudents([]);
    }
  }, [selectedClass, selectedSection, SchoolID]);

  useEffect(() => {
    let filtered = [...allStudents];

    if (searchTerm) {
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        filtered = filtered.filter(student => {
          return (
              student.studentName?.toLowerCase().includes(lowerCaseSearchTerm) ||
              student.photoNo?.toLowerCase().includes(lowerCaseSearchTerm) 
          );
      });
    }
    setFilteredStudents(filtered);
  }, [searchTerm, allStudents]);

  if (!SchoolID) {
    return <div className="text-center mt-10 text-red-500 font-semibold">Please Select School</div>;
  }

  return (
    <>
      {/* Enhanced Mobile-Responsive Filter Bar */}
      <div className="py-2 fixed top-[95px] w-full z-10 bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 no-print">
        <div className="max-w-7xl mx-auto px-4">
          {/* Mobile Layout */}
          <div className="flex flex-col space-y-3 sm:hidden">
            <input
              type="text"
              placeholder="Search by Name/Photo No..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            <div className="flex space-x-2">
              <select
                name="studentClass"
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                value={selectedClass}
                onChange={handleClassChange}
              >
                <option value="" disabled>
                  Select Class
                </option>
                {getClass?.map((cls, index) => (
                  <option
                    key={index}
                    value={cls.className}
                    className="text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                  >
                    {cls?.className === 'all' ? "All Classes" : cls?.className}
                  </option>
                ))}
              </select>
              <select
                name="studentSection"
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                value={selectedSection}
                onChange={handleSectionChange}
                disabled={!selectedClass || selectedClass === "all"}
              >
                <option value="" disabled>
                  Select Section
                </option>
                {availableSections?.map((item, index) => (
                  <option key={index} value={item}
                    className="text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                  >
                    {item}
                  </option>
                ))}
              </select>
              <button
                onClick={handlePrint}
                disabled={filteredStudents.length === 0}
                title={filteredStudents.length === 0 ? "No students to print" : "Print ID Cards"}
                className="px-4 py-2 rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 transition-colors"
              >
                <FaPrint size={18} />
              </button>
            </div>
          </div>

          {/* Desktop Layout */}
          <div className="hidden sm:flex items-center justify-center space-x-4">
            <input
              type="text"
              placeholder="Search by Name/Photo No..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            <select
              name="studentClass"
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none min-w-[140px]"
              value={selectedClass}
              onChange={handleClassChange}
            >
              <option value="" disabled>
                Select Class
              </option>
              {getClass?.map((cls, index) => (
                <option
                  key={index}
                  value={cls.className}
                  className="text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                >
                  {cls?.className === 'all' ? "All Classes" : cls?.className}
                </option>
              ))}
            </select>
            <select
              name="studentSection"
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none min-w-[140px] disabled:opacity-50 disabled:cursor-not-allowed"
              value={selectedSection}
              onChange={handleSectionChange}
              disabled={!selectedClass || selectedClass === "all"}
            >
              <option value="" disabled>
                Select Section
              </option>
              {availableSections?.map((item, index) => (
                <option key={index} value={item}
                  className="text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                >
                  {item}
                </option>
              ))}
            </select>
            <button
              onClick={handlePrint}
              disabled={filteredStudents.length === 0}
              title={filteredStudents.length === 0 ? "No students to print" : "Print ID Cards"}
              className="px-4 py-2 rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 transition-colors"
            >
              <FaPrint size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Hidden component for printing */}
      <div style={{ display: "none" }}>
        <PrintableIDCards ref={componentToPrintRef} students={filteredStudents} schoolDetails={schoolDetails} />
      </div>

      {/* Enhanced Content Area */}
      <div className="pt-[140px] sm:pt-[120px] pb-6 px-4 no-print">
        <div className="max-w-7xl mx-auto">
          {/* Conditional Rendering Based on State */}
          {!selectedClass && !selectedSection ? (
            // Initial state - no class/section selected
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="text-6xl mb-4">📷</div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Select Class and Section
              </h3>
              <p className="text-gray-600 dark:text-gray-400 max-w-md">
                Please select a class and section from the filters above to view student ID cards.
              </p>
            </div>
          ) : filteredStudents.length > 0 ? (
            // Students found
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredStudents.map((val, index) => (
                <div
                  key={val.studentId || index}
                  className="bg-white dark:bg-gray-800 relative shadow-lg hover:shadow-xl transition-shadow duration-300 rounded-xl p-4 border border-gray-200 dark:border-gray-700"
                >
                  {/* Status Badge and Edit Button */}
                  <div className="absolute top-3 right-3 flex items-center gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      val?.assignedThirdParty == null 
                        ? "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200" 
                        : "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                    }`}>
                      {val?.assignedThirdParty == null ? "Admin" : "T-Party"}
                    </span>
                    <button
                      onClick={() => handleEditClick(val)}
                      className="p-1.5 rounded-full bg-orange-100 hover:bg-orange-200 dark:bg-orange-900 dark:hover:bg-orange-800 text-orange-600 dark:text-orange-400 transition-colors"
                      title="Edit Student"
                    >
                      <FaEdit className="text-sm" />
                    </button>
                  </div>

                  {/* Student Content */}
                  <div className="flex items-start gap-3 mt-8">
                    <div className="flex-shrink-0">
                      <img
                        src={val?.studentImage?.url || "https://cdn-icons-png.flaticon.com/512/149/149071.png"}
                        alt={val?.studentName || "Student"}
                        className="w-16 h-16 rounded-lg object-cover border-2 border-gray-200 dark:border-gray-600"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                        {val?.studentName || "N/A"}
                      </h4>
                      <div className="space-y-1 mt-2">
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          <span className="font-medium">Photo No:</span> <span className="text-green-600 dark:text-green-400 font-semibold">{val?.photoNo || "N/A"}</span>
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          <span className="font-medium">Class:</span> {val?.class || "N/A"} - {val?.section || "N/A"}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          <span className="font-medium">Father:</span> {val?.udisePlusDetails?.father_name || "N/A"}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          <span className="font-medium">DOB:</span>{" "}
                          {val?.dateOfBirth
                            ? moment(val.dateOfBirth).format("DD-MMM-YYYY")
                            : "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            // No students found for selected class/section
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="text-6xl mb-4">📚</div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                No Students Found
              </h3>
              <p className="text-gray-600 dark:text-gray-400 max-w-md">
                {searchTerm 
                  ? `No students found matching "${searchTerm}" in ${selectedClass} - ${selectedSection}.`
                  : `No students found in ${selectedClass} - ${selectedSection}.`
                }
              </p>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="mt-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                >
                  Clear Search
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { xs: "90%", sm: "80%", md: "50%" },
            maxWidth: "600px",
            bgcolor: "background.paper",
            boxShadow: 24,
            borderRadius: 2,
          }}
        >
          <Box display="flex" justifyContent="space-between" alignItems="center" p={2} borderBottom="1px solid #eee">
            <Typography variant="h6">Edit Student</Typography>
            <IconButton onClick={() => setModalOpen(false)} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
          <EditForm studentData={student} buttonLabel="Update" setIsOpen={setModalOpen} setReRender={setReRender} />
        </Box>
      </Modal>
    </>
  );
}

export default IDCard;
