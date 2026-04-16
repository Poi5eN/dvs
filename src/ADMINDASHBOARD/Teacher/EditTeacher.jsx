import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import moment from "moment";
import { ReactInput } from "../../Dynamic/ReactInput/ReactInput";
import { ReactSelect } from "../../Dynamic/ReactSelect/ReactSelect";
import Button from "../../Dynamic/utils/Button";
import { AdminGetAllClasses, editTeacher } from "../../Network/AdminApi";
import { useStateContext } from "../../contexts/ContextProvider";
import PageHeaderWithBreadcrumb from "../../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../../Dynamic/BreadcrumbList";
import ImageCaptureCrop from "../../Dynamic/Camera/ImageCaptureCrop";
import {
  FiEye,
  FiEyeOff,
  FiLock,
  FiUnlock,
  FiKey,
  FiShield,
  FiAlertTriangle,
  FiCheck
} from "react-icons/fi";


const EditTeacher = ({ teacherDetails, handleCancel, setIsEdit }) => {
   const { setIsLoader } = useStateContext();
  const [getClass, setGetClass] = useState([]);
  const [selectedClass, setSelectedClass] = useState(teacherDetails?.classTeacher || "");
  const [selectedSection, setSelectedSection] = useState(teacherDetails?.section || ""); // Initialize with existing section
  const [availableSections, setAvailableSections] = useState([]);
  const [teacherData, setTeacherData] = useState({});

  // Password management states
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  useEffect(() => {
    if (teacherDetails) {
      setTeacherData(teacherDetails);
      setSelectedClass(teacherDetails.classTeacher || "");  // Initialize selectedClass
      setSelectedSection(teacherDetails.section || ""); // Initialize selectedSection
     
    }
  }, [teacherDetails]);


  useEffect(() => {
    setIsLoader(true)
    const getAllClasses = async () => {
      try {
        const response = await AdminGetAllClasses();
        if (response?.success) {
          let classes = response.classes;
          setGetClass(classes.sort((a, b) => a - b));

          // Set initial available sections based on the teacher's class
          if (teacherDetails?.classTeacher) {
            const initialClass = classes.find(cls => cls.className === teacherDetails.classTeacher);
            setAvailableSections(initialClass?.sections || []);
          }
        } else {
          toast.error(response?.message);
        }
      } catch (error) {
        console.log("error", error);
      }
      finally{
        setIsLoader(false)
      }
    };
    getAllClasses();
  }, [teacherDetails?.classTeacher]);

  const handleOnChange = (e) => {
    const { name, value } = e.target;
    setTeacherData({ ...teacherData, [name]: value });
  };

  const handleClassChange = (e) => {
    const selectedClassName = e.target.value;
    setSelectedClass(selectedClassName);  // Update selectedClass state
    setTeacherData(prevData => ({
      ...prevData,
      classTeacher: selectedClassName, // Update class in teacherData
      section: ""           // Reset section when class changes
    }));

    const selectedClassObj = getClass?.find(
      (cls) => cls.className === selectedClassName
    );

    if (selectedClassObj) {
      setAvailableSections(selectedClassObj.sections);
      setSelectedSection(""); // Clear selected section as well
      
    } else {
      setAvailableSections([]);
      setSelectedSection("");
      
    }
  };

  const handleSectionChange = (e) => {
    const newSection = e.target.value;
    setSelectedSection(newSection);  // Update selectedSection state
    setTeacherData(prevData => ({
      ...prevData,
      section: newSection  // Update section in teacherData
    }));
 
  };

  const dynamicOptions = getClass.map((cls) => ({
    label: cls.className,
    value: cls.className,
  }));

  const DynamicSection = availableSections?.map((item) => ({
    label: item,
    value: item,
  }));
  const handleUpdate = async(e) => {
    setIsLoader(true)
    e.preventDefault();
    const payload = {
      "teacherName": teacherData?.teacherName,
      "employeeId":  teacherData?.employeeId,
      "email":  teacherData?.email,
      "dateOfBirth": teacherData?.dateOfBirth,
      // "status": teacherData?.teacherName,
      "qualification":  teacherData?.qualification,
      "salary": Number( teacherData?.salary),
      // "subject": ["Physics", "Mathematics"],
      "gender": teacherData?.gender,
      // "joiningDate": "2010-01-01",
      "address":  teacherData?.address,
      "contact":Number( teacherData?.contact),
      "experience":  teacherData?.experience,
      "section":  teacherData?.section?teacherData?.section:selectedSection,
      "classTeacher":  teacherData?.classTeacher?teacherData?.classTeacher:selectedClass,
      //  "section":  selectedSection,
      // "classTeacher": selectedClass,
      "image": teacherData?.teacherImage?teacherData?.teacherImage: teacherData?.image,
      // "role": "teacher"
    }
    
    const formDataToSend = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (["image"].includes(key)) {
        if (value && value instanceof File) {
          formDataToSend.append(key, value); // Only append if it's a new file
        }
      } else {
        formDataToSend.append(key, String(value));
      }
    });
   
try {
  const response =await editTeacher(teacherData?.teacherId,formDataToSend)
  if(response?.success){
    toast.success(response?.message)
    setIsEdit(false)
    handleCancel()
  }
  else{
    toast.error(response?.message)
  }
} catch (error) {
  console.log("error",error)
}
finally{
  setIsLoader(false)
}

  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setTeacherData({
        ...teacherData,
        image: file,
      });
    }}

        const handleImageProcessed = (fileObject, imageFieldName) => {
    setTeacherData  ((prevPayload) => ({
        ...prevPayload,
        [imageFieldName]: fileObject, // fileObject will be a File or null
    }));
};

  // Password management functions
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

      // Call API to update password
      const response = await editTeacher(teacherData?.teacherId, {
        password: passwordData.newPassword,
        passwordUpdate: true
      });

      if (response?.success) {
        toast.success('Password updated successfully');
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        setShowPasswordSection(false);
      } else {
        toast.error(response?.message || 'Failed to update password');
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
  return (
    <div className="">
       <PageHeaderWithBreadcrumb
        breadcrumbItems={BreadcrumbList.admission}
        title="Update Teacher Details"
      />
       {/* <h1 className="text-xl font-bold mb-6">Edit Teacher Profile</h1> */}

      <div className="py-5 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 xl:grid-cols-6 gap-2 p-4 bg-white ">
        <ReactInput type="text" name="teacherName" label="Teacher's Name" onChange={handleOnChange} value={teacherData?.teacherName || ""} />
        <ReactInput type="text" name="employeeId" label="Employee Id" onChange={handleOnChange} value={teacherData?.employeeId || ""} />
        <ReactInput type="text" name="email" label="Teacher's Email" onChange={handleOnChange} value={teacherData?.email || ""} />
        <ReactInput type="number" name="contact" label="Teacher's contact" onChange={handleOnChange} value={teacherData?.contact || ""} />
        <ReactInput type="text" name="admissionNumber" label="Admission Number" onChange={handleOnChange} value={teacherData?.admissionNumber || ""} />
        <ReactInput type="date" label="Date Of Birth" onChange={handleOnChange} name="dateOfBirth" value={moment(teacherData?.dateOfBirth, "YYYY-MM-DD").format("YYYY-MM-DD")} />
        <ReactInput type="text" label="Qualification" onChange={handleOnChange} name="qualification" value={teacherData?.qualification} />
        <ReactInput type="number" label="Salary" onChange={handleOnChange} name="salary" value={teacherData?.salary} />
        <ReactInput type="text" label="Subject" onChange={handleOnChange} name="subject" value={teacherData?.subject} />
        <ReactInput type="text" label="Address" onChange={handleOnChange} name="address" value={teacherData?.address} />
        <ReactInput type="text" label="Experience" onChange={handleOnChange} name="experience" value={teacherData?.experience} />
        <ReactSelect name="gender" value={teacherData?.gender || ""} handleChange={handleOnChange} label="Gender" dynamicOptions={[{ label: "Male", value: "Male" }, { label: "Female", value: "Female" }, { label: "Other", value: "Other" }]} />
        <ReactSelect
          required={true}
          name="classTeacher"  // Corrected name attribute
          value={selectedClass}
          handleChange={handleClassChange}
          label="Select a Class"
          dynamicOptions={dynamicOptions}
        />
        <ReactSelect
          name="section"  // Corrected name attribute
          value={selectedSection} // Use selectedSection state
          handleChange={handleSectionChange} // Use the handleSectionChange function
          label="Select a Section"
          dynamicOptions={DynamicSection}
        />
          {/* <ReactInput
            type="file"
            label="Teacher Image"
            accept="image/*"
            onChange={handleImageChange}  // Use new handler
            name="image" // Keep this name
          /> */}
           <ImageCaptureCrop
                                  label="Teacher Photo"
                                  onImageCropped={(file) => handleImageProcessed(file, 'teacherImage')}
                                  initialImageUrl={typeof teacherData?.image === 'string' ? teacherData?.image : teacherData?.image?.url}
                                  aspectRatio={1}
                                  previewSize={120}
                              />
        {/* {teacherData.image && (<img src={teacherData?.image?.url || URL.createObjectURL(teacherData.image)} alt="Preview" className="w-10 h-10 object-cover rounded-md" />)} */}
      </div>

      {/* Password Management Section */}
      <div className="mt-8 bg-white border border-gray-200 rounded-xl shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-red-100 rounded-lg">
                <FiLock className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Password Management</h3>
                <p className="text-sm text-gray-500">Update teacher login credentials</p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowPasswordSection(!showPasswordSection)}
              className="flex items-center px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
            >
              <FiKey className="w-4 h-4 mr-2" />
              {showPasswordSection ? 'Hide' : 'Change Password'}
            </motion.button>
          </div>
        </div>

        <AnimatePresence>
          {showPasswordSection && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="p-6 space-y-6">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <FiAlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-medium text-yellow-800">Security Notice</h4>
                      <p className="text-sm text-yellow-700 mt-1">
                        Changing the password will require the teacher to log in with the new credentials.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPasswords.new ? 'text' : 'password'}
                          value={passwordData.newPassword}
                          onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
                          className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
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
                            <span className="text-gray-600">Password strength:</span>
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
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Confirm New Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPasswords.confirm ? 'text' : 'password'}
                          value={passwordData.confirmPassword}
                          onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
                          className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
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
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-900 mb-3">Password Requirements</h4>
                    <ul className="space-y-2 text-sm text-gray-600">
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

                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => {
                      setShowPasswordSection(false);
                      setPasswordData({
                        currentPassword: '',
                        newPassword: '',
                        confirmPassword: ''
                      });
                    }}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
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
                    className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                  >
                    {isChangingPassword ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Updating...</span>
                      </>
                    ) : (
                      <>
                        <FiShield className="w-4 h-4" />
                        <span>Update Password</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex justify-end gap-3 mt-6">
        <Button name="Update" color={"green"} onClick={handleUpdate}  width="full" />
        <Button name="Cancel" color={"gray"} onClick={() => setIsEdit(false)} width="full" />

      </div>
    </div>
  );
};

export default EditTeacher;

