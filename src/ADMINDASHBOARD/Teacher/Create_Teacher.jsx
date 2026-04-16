import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { toast } from "react-toastify";
import "../../Dynamic/Form/FormStyle.css";
import { useStateContext } from "../../contexts/ContextProvider";
import {
  FaEdit,
  FaUsers,
  FaUserTie,
  FaPlus,
  FaGraduationCap,
  FaEnvelope,
  FaPhone,
  FaCalendarAlt
} from "react-icons/fa";
import {
  FiUserPlus,
  FiEdit3,
  FiMail,
  FiPhone,
  FiCalendar,
  FiUser,
  FiBookOpen,
  FiAward,
  FiKey,
  FiLock,
  FiDownload,
  FiFilter,
  FiSearch,
  FiEye,
  FiEyeOff,
  FiCheck,
  FiAlertTriangle
} from "react-icons/fi";
import { AdminGetAllClasses, getAllTeachers } from "../../Network/AdminApi";
import EditTeacher from "./EditTeacher";
import Table from "../../Dynamic/Table";
import moment from "moment";
import Button from "../../Dynamic/utils/Button";
import PageHeaderWithBreadcrumb from "../../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../../Dynamic/BreadcrumbList";
import { ReactInput } from "../../Dynamic/ReactInput/ReactInput";
import { ReactSelect } from "../../Dynamic/ReactSelect/ReactSelect";
import Modal from "../../Dynamic/Modal";
import ImageCaptureCrop from "../../Dynamic/Camera/ImageCaptureCrop";
import StudentTable from "../../Dynamic/StudentTable";
import { API_CONFIG } from '../../config/apiConfig';

const authToken = localStorage.getItem("token");

const toastifyTiming = {
  autoClose: 1000,
};

const initialState = {
  teacherName: "",
  employeeId: "",
  email: "",
  password: "",
  dateOfBirth: "",
  qualification: "",
  salary: "",
  subject: "",
  gender: "",
  joiningDate: "",
  address: "",
  contact: "",
  experience: "",
  section: "",
  classTeacher: "",
  image: null,
};

function CreateTeacher() {
  const { currentColor, setIsLoader } = useStateContext();
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [availableSections, setAvailableSections] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [teacherDetails, setTeacherDetails] = useState([]);
  const [formData, setFormData] = useState(initialState);
  const [submittedData, setSubmittedData] = useState([]);
  const [getClass, setGetClass] = useState([]);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [passwordData, setPasswordData] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    new: false,
    confirm: false
  });
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterClass, setFilterClass] = useState("");
  const [filterSection, setFilterSection] = useState("");

  const toggleModal = () => {
    // setIsOpen(!isOpen);
    setModalOpen(!modalOpen)
    if (modalOpen) {
      setFormData(initialState);
    }
  };

  const getAllClass = async () => {
    try {
      const response = await AdminGetAllClasses();
      if (response?.success) {
        let classes = response.classes;
        setGetClass(classes.sort((a, b) => a - b));
      }
    } catch (error) {
      console.log("error", error);
    }
  };

  useEffect(() => {
    getAllClass();
  }, []);

  const handleClassChange = (e) => {
    const selectedClassName = e.target.value;
    setSelectedClass(selectedClassName);
    console.log("Selected Class:", selectedClassName); // Debugging
    const selectedClassObj = getClass?.find((cls) => cls.className === selectedClassName);
    if (selectedClassObj) {
      setAvailableSections(selectedClassObj.sections);
    } else {
      setAvailableSections([]);
    }
  };

  const handleSectionChange = (e) => {
    setSelectedSection(e.target.value);
    console.log("Selected Section:", e.target.value); // Debugging
  };

  const dynamicOptions = getClass.map((cls) => ({
    label: cls.className,
    value: cls.className,
  }));
  const DynamicSection = availableSections?.map((item) => ({
    label: item,
    value: item,
  }));

  const getTeachers = async () => {
    setIsLoader(true);
    try {
      const response = await getAllTeachers();
      if (response?.success) {
        setSubmittedData(response?.data);
      } else {
        toast.error(response?.message);
      }
    } catch (error) {
      console.log("error", error);
      toast.error("Failed to fetch teachers.");
    } finally {
      setIsLoader(false);
    }
  };

  useEffect(() => {
    getTeachers();
  }, [isEdit]);

  const handleFieldChange = (fieldName, value) => {
    setFormData((prevFormData) => ({
      ...prevFormData,
      [fieldName]: value,
    }));
  };

  const handleSelectChange = (fieldName, value) => {
    setFormData((prevFormData) => ({
      ...prevFormData,
      [fieldName]: value,
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevFormData) => ({
      ...prevFormData,
      [name]: value,
    }));
  };
  const handleImageProcessed = (fileObject, imageFieldName) => {
    setFormData((prevPayload) => ({
      ...prevPayload,
      [imageFieldName]: fileObject, // fileObject will be a File or null
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prevFormData) => ({
        ...prevFormData,
        image: file,
      }));
    }
  };

  const handleSubmit = async () => {
    if(!formData?.teacherName){
      toast("Please Fill Name ","warn");
      return
    }
    if(!formData?.email){
      toast("Please Fill email ","warn");
      return
    }
    if(!formData?.password){
      toast("Please Fill password ","warn");
      return
    }
    if(!selectedClass){
      toast("Please Select Class ","warn");
      return
    }
    if(!selectedSection){
      toast("Please Select Section ","warn");
      return
    }
    const formDataToSend = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      if (key === "image" && value instanceof File) {
        formDataToSend.append(key, value);
      } else if (value !== null && value !== undefined && value !== "") {
        formDataToSend.append(key, String(value));
      }
    });

    // Explicitly append classTeacher and section
    formDataToSend.append("classTeacher", selectedClass);
    formDataToSend.append("section", selectedSection);

    // Debug output
    for (let pair of formDataToSend.entries()) {
      console.log(pair[0] + ": " + pair[1]);
    }

    setIsLoader(true);
    try {
      const response = await axios.post(
        `${API_CONFIG.API_URL}/adminRoute/teacher`,
        formDataToSend,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${authToken}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      setFormData(initialState);
      getTeachers();
      setModalOpen(false)
      toast.success("Form submitted successfully!");
      // setIsOpen(false);
    } catch (error) {
      console.error("Error:", error.response ? error.response.data : error.message);
      if (error.response && error.response.status === 400) {
        toast.error(error.response.data?.message || "Validation error or email already exists.", toastifyTiming);
        return;
      }
      toast.error(
        error.response?.data?.message || "An error occurred while submitting the form.",
        toastifyTiming
      );
    } finally {
      setIsLoader(false);
    }
  };

  const onEdit = (val) => {
    setIsEdit(true);
    setTeacherDetails(val);
  };

  const handleCancel = () => {
    setIsEdit(false);
  };

  // Password management functions
  const openPasswordModal = (teacher) => {
    setSelectedTeacher(teacher);
    setPasswordModalOpen(true);
    setPasswordData({ newPassword: '', confirmPassword: '' });
    setPasswordStrength(0);
  };

  const closePasswordModal = () => {
    setPasswordModalOpen(false);
    setSelectedTeacher(null);
    setPasswordData({ newPassword: '', confirmPassword: '' });
    setPasswordStrength(0);
  };

  const handlePasswordChange = (field, value) => {
    setPasswordData(prev => ({
      ...prev,
      [field]: value
    }));

    if (field === 'newPassword') {
      setPasswordStrength(calculatePasswordStrength(value));
    }
  };

  const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[a-z]/.test(password)) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 25;
    if (/[^A-Za-z0-9]/.test(password)) strength += 25;
    return Math.min(strength, 100);
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength < 25) return 'bg-red-500';
    if (passwordStrength < 50) return 'bg-orange-500';
    if (passwordStrength < 75) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength < 25) return 'Weak';
    if (passwordStrength < 50) return 'Fair';
    if (passwordStrength < 75) return 'Good';
    return 'Strong';
  };

  const handlePasswordUpdate = async () => {
    if (!passwordData.newPassword || !passwordData.confirmPassword) {
      toast.error('Please fill in all password fields');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    try {
      setIsChangingPassword(true);

      const response = await axios.put(
        `${API_CONFIG.API_URL}/adminRoute/updateTeacherPassword/${selectedTeacher.teacherId}`,
        { password: passwordData.newPassword },
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      if (response?.data?.success) {
        toast.success('Password updated successfully');
        closePasswordModal();
      } else {
        toast.error(response?.data?.message || 'Failed to update password');
      }
    } catch (error) {
      console.error('Password update error:', error);
      toast.error('Failed to update password');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  // Export functions
  const exportToCSV = () => {
    if (submittedData.length === 0) {
      toast.error("No data to export");
      return;
    }

    const headers = ["Name", "Employee ID", "Email", "Class", "Section", "Contact", "Joining Date"];
    const csvContent = [
      headers.join(","),
      ...submittedData.map(teacher => [
        teacher.teacherName,
        teacher.employeeId,
        teacher.email,
        teacher.classTeacher || "N/A",
        teacher.section || "N/A",
        teacher.contact,
        moment(teacher.joiningDate).format("DD-MMM-YYYY")
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `teachers_${moment().format("YYYY-MM-DD")}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportToPDF = () => {
    // This would require a PDF library like jsPDF
    toast.info("PDF export functionality coming soon");
  };

  const THEAD = [
    { id: "SN", label: "S No.", width: "5" },
    { id: "photo", label: "Photo", width: "7" },
    // { id: "employeeID", label: "Employee ID" },
    { id: "name", label: "Name" },
    { id: "email", label: "Email" },
    { id: "password", label: "Password" },
    { id: "class", label: "Class Teacher" },
    { id: "section", label: "Section" },
    { id: "contact", label: "Contact" },
    { id: "joiningDate", label: "Joining Date" },
    { id: "action", label: "Action" },
  ];

  // Filter and search functionality
  const filteredTeachers = submittedData.filter(teacher => {
    const matchesSearch = teacher.teacherName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         teacher.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         teacher.employeeId?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesClass = !filterClass || teacher.classTeacher === filterClass;
    const matchesSection = !filterSection || teacher.section === filterSection;

    return matchesSearch && matchesClass && matchesSection;
  });

  const tBody = filteredTeachers?.map((val, ind) => ({
    SN: ind + 1,
    photo: (
      <img
        src={
          val.image?.url ||
          "https://www.stcroixstoves.com/wp-content/uploads/2020/04/no.png"
        }
        alt="photo"
        className="w-10 h-10 object-cover rounded-md"
      />
    ),
    // employeeID: (
    //   <span className="text-green-800 font-semibold">{val.employeeId}</span>
    // ),
    name: val.teacherName,
    email: val.email,
    password: val.password,
    class: val.classTeacher === "Not a class teacher" || !val.classTeacher ? "N/A" : val.classTeacher,
    section: val.classTeacher === "Not a class teacher" || !val.classTeacher ? "N/A" : val.section,
    contact: val.contact,
    joiningDate: moment(val.joiningDate).format("DD-MMM-YYYY"),
    action: (
      <div className="flex justify-center gap-3">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => onEdit(val)}
          className="p-2 bg-yellow-100 hover:bg-yellow-200 text-yellow-700 rounded-lg transition-colors"
          title="Edit Teacher"
        >
          <FiEdit3 className="w-4 h-4" />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => openPasswordModal(val)}
          className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors"
          title="Change Password"
        >
          <FiKey className="w-4 h-4" />
        </motion.button>
      </div>
    ),
  }));

  return (
    <>
      {!isEdit ? (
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
                  <div className="flex items-center justify-center w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-xl">
                    <FaUserTie className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Teachers</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Manage teaching staff</p>
                  </div>
                </div>
                <div className="mt-4 sm:mt-0 flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={exportToCSV}
                    className="inline-flex items-center px-3 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-xl shadow-sm transition-colors duration-200"
                  >
                    <FiDownload className="w-4 h-4 mr-2" />
                    Export CSV
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={toggleModal}
                    className="inline-flex items-center px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-xl shadow-sm transition-colors duration-200"
                  >
                    <FiUserPlus className="w-4 h-4 mr-2" />
                    Add New Teacher
                  </motion.button>
                </div>
              </div>
            </div>
          </div>

          {/* Filters Section */}
          <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
            <div className="px-4 sm:px-6 lg:px-8 py-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search teachers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 w-full border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <select
                  value={filterClass}
                  onChange={(e) => setFilterClass(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="">All Classes</option>
                  {getClass.map(cls => (
                    <option key={cls.className} value={cls.className}>{cls.className}</option>
                  ))}
                </select>

                <select
                  value={filterSection}
                  onChange={(e) => setFilterSection(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="">All Sections</option>
                  {["A", "B", "C", "D", "E"].map(section => (
                    <option key={section} value={section}>{section}</option>
                  ))}
                </select>

                <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                  <FiFilter className="w-4 h-4 mr-2" />
                  Showing {filteredTeachers.length} of {submittedData.length} teachers
                </div>
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="px-4 sm:px-6 lg:px-8 py-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
          <Modal isOpen={modalOpen} setIsOpen={setModalOpen} title={"Create"} maxWidth="500px">
            <div className="p-4 md:p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-4">

                <ReactInput
                  type="text"
                  name="teacherName"
                  required={true}
                  label="Full Name"
                  onChange={handleInputChange}
                  value={formData.teacherName}
                />
                <ReactInput
                  type="text"
                  name="employeeId"
                  // required={true}
                  label="Employee ID"
                  onChange={handleInputChange}
                  value={formData.employeeId}
                />
                <ReactInput
                  type="email"
                  name="email"
                  required={true}
                  label="Email"
                  onChange={handleInputChange}
                  value={formData.email}
                />
                <ReactInput
                  type="password"
                  name="password"
                  required={true}
                  label="Password"
                  onChange={handleInputChange}
                  value={formData.password}
                />
                <ReactInput
                  type="date"
                  name="dateOfBirth"
                  // required={true}
                  label="Date of Birth"
                  onChange={handleInputChange}
                  value={formData.dateOfBirth}
                />
                <ReactInput
                  type="text"
                  name="qualification"
                  // required={true}
                  label="Qualification"
                  onChange={handleInputChange}
                  value={formData.qualification}
                />
                <ReactInput
                  type="number"
                  name="salary"
                  // required={true}
                  label="Salary"
                  onChange={handleInputChange}
                  value={formData.salary}
                />
                <ReactInput
                  type="text"
                  name="subject"
                  // required={true}
                  label="Subject Taught"
                  onChange={handleInputChange}
                  value={formData.subject}
                />
                <ReactInput
                  type="date"
                  name="joiningDate"
                  // required={true}
                  label="Joining Date"
                  onChange={handleInputChange}
                  value={formData.joiningDate}
                />
                <ReactInput
                  type="text"
                  name="address"
                  // required={true}
                  label="Address"
                  onChange={handleInputChange}
                  value={formData.address}
                />
                <ReactInput
                  type="tel"
                  maxLength="10"
                  name="contact"
                  // required={true}
                  label="Contact Number"
                  onChange={handleInputChange}
                  value={formData.contact}
                />
                <ReactSelect
                  // required={true}
                  name="experience"
                  value={formData.experience}
                  handleChange={handleInputChange}
                  label="Years of Experience"
                  dynamicOptions={[
                    { label: "1", value: "1" },
                    { label: "2", value: "2" },
                    { label: "3", value: "3" },
                    { label: "4", value: "4" },
                    { label: "5", value: "5" },
                    { label: "6", value: "6" },
                    { label: "7", value: "7" },
                    { label: "8", value: "8" },
                    { label: "9", value: "9" },
                    { label: "10", value: "10" },
                    { label: "10+", value: "10+" },
                  ]}
                />
                <ReactSelect
                  name="gender"
                  value={formData?.gender}
                  handleChange={handleInputChange}
                  label="Gender"
                  dynamicOptions={[
                    { label: "Male", value: "Male" },
                    { label: "Female", value: "Female" },
                    { label: "Other", value: "Other" },
                  ]}
                />
                <ReactSelect
                  required={true}
                  name="classTeacher"
                  value={selectedClass}
                  handleChange={handleClassChange}
                  label="Select a Class"
                  dynamicOptions={dynamicOptions}
                />
                <ReactSelect
                  required={true}
                  name="section"
                  value={selectedSection}
                  handleChange={handleSectionChange}
                  label="Select a Section"
                  dynamicOptions={DynamicSection}
                />
                <ImageCaptureCrop
                  label="Photo"
                  onImageCropped={(file) => handleImageProcessed(file, 'image')}
                  initialImageUrl={typeof formData.image === 'string' ? formData.image : null}
                  aspectRatio={1}
                  previewSize={120}
                />

                {/* <ReactInput
                  type="file"
                  name="image"
                  label="Profile Pic"
                  onChange={handleImageChange}
                  accept="image/*"
                /> */}
              </div>
              <div className="flex items-center justify-end gap-3 p-4 md:p-5 border-t border-gray-200 rounded-b dark:border-gray-600 mt-4">
                <Button
                  name="Submit"
                  onClick={handleSubmit}
                />
                <Button
                  name="Cancel"
                   color={"gray"}
                  onClick={toggleModal}
                 
                />
              </div>
            </div>
          </Modal>

            <StudentTable tBody={tBody} tHead={THEAD} />
            </motion.div>
          </div>

          {/* Password Change Modal */}
          <Modal isOpen={passwordModalOpen} setIsOpen={setPasswordModalOpen} title="Change Teacher Password" maxWidth="500px">
            <div className="p-6">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Change Password for {selectedTeacher?.teacherName}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Employee ID: {selectedTeacher?.employeeId}
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswords.new ? 'text' : 'password'}
                      value={passwordData.newPassword}
                      onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
                      className="w-full px-3 py-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('new')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPasswords.new ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>

                  {passwordData.newPassword && (
                    <div className="mt-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Password strength:</span>
                        <span className={`font-medium ${passwordStrength >= 75 ? 'text-green-600' : passwordStrength >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {getPasswordStrengthText()}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                        <div
                          className={`h-2 rounded-full transition-all duration-300 ${getPasswordStrengthColor()}`}
                          style={{ width: `${passwordStrength}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPasswords.confirm ? 'text' : 'password'}
                      value={passwordData.confirmPassword}
                      onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
                      className="w-full px-3 py-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                      placeholder="Confirm new password"
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('confirm')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPasswords.confirm ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>

                  {passwordData.confirmPassword && passwordData.newPassword && (
                    <div className="mt-2 flex items-center space-x-2">
                      {passwordData.newPassword === passwordData.confirmPassword ? (
                        <>
                          <FiCheck className="w-4 h-4 text-green-500" />
                          <span className="text-sm text-green-600">Passwords match</span>
                        </>
                      ) : (
                        <>
                          <FiAlertTriangle className="w-4 h-4 text-red-500" />
                          <span className="text-sm text-red-600">Passwords do not match</span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Password Requirements</h4>
                  <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <li className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${passwordData.newPassword.length >= 8 ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                      <span>At least 8 characters</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${/[a-z]/.test(passwordData.newPassword) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                      <span>One lowercase letter</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${/[A-Z]/.test(passwordData.newPassword) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                      <span>One uppercase letter</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${/[0-9]/.test(passwordData.newPassword) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                      <span>One number</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-600 mt-6">
                <button
                  onClick={closePasswordModal}
                  className="px-4 py-2 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handlePasswordUpdate}
                  disabled={
                    !passwordData.newPassword ||
                    !passwordData.confirmPassword ||
                    passwordData.newPassword !== passwordData.confirmPassword ||
                    passwordStrength < 50 ||
                    isChangingPassword
                  }
                  className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                >
                  {isChangingPassword ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Updating...</span>
                    </>
                  ) : (
                    <>
                      <FiLock className="w-4 h-4" />
                      <span>Update Password</span>
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </Modal>
        </motion.div>
      ) : (
        <EditTeacher
          teacherDetails={teacherDetails}
          handleCancel={handleCancel}
          setIsEdit={setIsEdit}
          getTeachers={getTeachers}
        />
      )}
    </>
  );
}

export default CreateTeacher;

