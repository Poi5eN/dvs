
import React, { useCallback, useEffect, useState } from "react";
import {
  ActiveStudents,
  AdminGetAllClasses,
  promotionOfStudent,
  getStudentsBySession,
} from "../../../Network/AdminApi";
import Table from "../../../Dynamic/Table";
import Button from "../../../Dynamic/utils/Button";
import { toast } from "react-toastify";
import { useStateContext } from "../../../contexts/ContextProvider";
import { ReactSelect } from "../../../Dynamic/ReactSelect/ReactSelect";
import PageHeaderWithBreadcrumb from "../../../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../../../Dynamic/BreadcrumbList";

const Promotion = () => {
  const { setIsLoader } = useStateContext();
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [studentDetails, setStudentDetails] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [getClass, setGetClass] = useState([]);
  const [fromSections, setFromSections] = useState([]);
  const [toSections, setToSections] = useState([]);
  const [historicalStudents, setHistoricalStudents] = useState([]);
  const session=JSON.parse(localStorage.getItem("session"))
  const sessionOptions = [
    { label: "2024-2025", value: "2024-2025" },
    { label: "2025-2026", value: "2025-2026" },
    { label: "2026-2027", value: "2026-2027" },
  ];

  const [values, setValues] = useState({
    fromClass: "",
    fromSection: "",
    toClass: "",
    toSection: "",
    toSession: "",
  });

  const studentData = async () => {
    setIsLoader(true);
    try {
      const response = await ActiveStudents(session);  
      if (response?.success) {
        setStudentDetails(response?.students?.data?.reverse() || []);
      } else {
        toast.error("Failed to fetch students");
      }
    } catch (error) {
      toast.error("Error fetching students");
    } finally {
      setIsLoader(false);
    }
  };

  const fetchAllClasses = useCallback(async () => {
    setIsLoader(true);
    try {
      const response = await AdminGetAllClasses();
      if (response?.success) {
        setGetClass(response.classes || []);
      } else {
        toast.error("Failed to fetch classes");
      }
    } catch (error) {
      toast.error("Error fetching classes");
    } finally {
      setIsLoader(false);
    }
  }, [setIsLoader]);

  useEffect(() => {
    studentData();
    fetchAllClasses();
  }, [fetchAllClasses]);

  const filterStudents = (cls, sec) => {
    const filtered = studentDetails.filter((student) => {
      const matchClass = cls ? student.class === cls : true;
      const matchSection = sec ? student.section === sec : true;
      return matchClass && matchSection;
    });
    setFilteredStudents(filtered);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));

    if (name === "fromClass") {
      const classObj = getClass.find((cls) => cls.className === value);
      setFromSections(classObj?.sections || []);
      filterStudents(value, values.fromSection);
    } else if (name === "fromSection") {
      filterStudents(values.fromClass, value);
    } else if (name === "toClass") {
      const classObj = getClass.find((cls) => cls.className === value);
      setToSections(classObj?.sections || []);
    }
  };

  const handleSelectAllChange = () => {
    const newSelectAll = !selectAll;
    setSelectAll(newSelectAll);
    setSelectedStudent(newSelectAll ? filteredStudents.map((s) => s._id) : []);
  };

  const handleCheckboxChange = (studentId) => {
    setSelectedStudent((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handlePromoteClick = async () => {
    if (!selectedStudent.length) {
      toast.error("No students selected for promotion");
      return;
    }
    if (!values.fromClass || !values.fromSection || !values.toClass || !values.toSection || !values.toSession) {
      toast.error("Please fill all promotion fields");
      return;
    }

    setIsLoader(true);
    const dataToUpdate = {
      students: selectedStudent,
      promotedClass: values.toClass,
      promotedSection: values.toSection,
      promotedSession: values.toSession,
    };

    try {
      const response = await promotionOfStudent(dataToUpdate);
      if (response?.success) {
        toast.success(response.message || "Students promoted successfully");
        setValues({ fromClass: "", fromSection: "", toClass: "", toSection: "", toSession: "" });
        setFilteredStudents([]);
        setSelectedStudent([]);
        setSelectAll(false);
        await studentData(); // Refresh student list
      } else {
        toast.error(response.message || "Failed to promote students");
      }
    } catch (error) {
      toast.error("Error promoting students");
    } finally {
      setIsLoader(false);
    }
  };

  const dynamicOptions = getClass.map((cls) => ({
    label: cls.className,
    value: cls.className,
  }));
  const fromSectionOptions = fromSections.map((item) => ({
    label: item,
    value: item,
  }));
  const toSectionOptions = toSections.map((item) => ({
    label: item,
    value: item,
  }));

  const THEAD = [
    {
      id: "select",
      label: (
        <input type="checkbox" checked={selectAll} onChange={handleSelectAllChange} />
      ),
    },
    { id: "SN", label: "S No." },
    { id: "admissionNumber", label: "Admission No" },
    { id: "fullName", label: "Name" },
    { id: "class", label: "Class" },
    { id: "section", label: "Section" },
    { id: "session", label: "Session" },
  ];

  const tBody = filteredStudents.map((val, ind) => ({
    select: (
      <input
        type="checkbox"
        checked={selectedStudent.includes(val._id)}
        onChange={() => handleCheckboxChange(val._id)}
      />
    ),
    SN: ind + 1,
    admissionNumber: <span className="text-red-700 font-semibold">{val.admissionNumber}</span>,
    fullName: val.studentName,
    class: val.class,
    section: val.section,
    session: val.session,
  }));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <PageHeaderWithBreadcrumb breadcrumbItems={BreadcrumbList.admission} title="Student Promotion"/>

      {/* Modern Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-800 dark:to-teal-800 rounded-2xl p-6 mb-6 text-white shadow-xl">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">🎓 Student Promotion</h1>
            <p className="text-emerald-100">Promote students to next class and session</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm">
              {filteredStudents.length} Students
            </div>
            {selectedStudent.length > 0 && (
              <div className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm">
                {selectedStudent.length} Selected
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modern Promotion Form */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden mb-6">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Promotion Configuration</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Select source and destination class details</p>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* From Section */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">From (Current)</h3>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Current Class</label>
                <ReactSelect
                  name="fromClass"
                  value={values.fromClass}
                  handleChange={handleInputChange}
                  dynamicOptions={dynamicOptions}
                  placeholder="Select current class..."
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Current Section</label>
                <ReactSelect
                  name="fromSection"
                  value={values.fromSection}
                  handleChange={handleInputChange}
                  dynamicOptions={fromSectionOptions}
                  placeholder="Select current section..."
                />
              </div>
            </div>
          </div>

          {/* To Section */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">To (Promotion)</h3>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Promotion Class</label>
                <ReactSelect
                  name="toClass"
                  value={values.toClass}
                  handleChange={handleInputChange}
                  dynamicOptions={dynamicOptions}
                  placeholder="Select promotion class..."
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Promotion Section</label>
                <ReactSelect
                  name="toSection"
                  value={values.toSection}
                  handleChange={handleInputChange}
                  dynamicOptions={toSectionOptions}
                  placeholder="Select promotion section..."
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Academic Session</label>
                <ReactSelect
                  name="toSession"
                  value={values.toSession}
                  handleChange={handleInputChange}
                  dynamicOptions={sessionOptions}
                  placeholder="Select academic session..."
                />
              </div>

              <button
                onClick={handlePromoteClick}
                disabled={!selectedStudent.length || !values.fromClass || !values.fromSection || !values.toClass || !values.toSection || !values.toSession}
                className="w-full mt-4 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
              >
                🎓 Promote Selected Students
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Students Table */}
      {filteredStudents.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Students for Promotion</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Select students to promote to the next class</p>
          </div>

          <Table isSearch={false} tHead={THEAD} tBody={tBody} />
        </div>
      )}
    </div>
  );
};

export default Promotion;