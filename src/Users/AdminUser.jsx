import React, { useEffect, useState } from "react";
import Button from "../Dynamic/utils/Button";
import { ReactInput } from "../Dynamic/ReactInput/ReactInput";
import { useStateContext } from "../contexts/ContextProvider";
import { updateAdmin,getAdminInfo } from "../Network/AdminApi";
import { toast } from "react-toastify";
import PageHeaderWithBreadcrumb from "../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../Dynamic/BreadcrumbList";

function AdminUser() {
  const { setIsLoader } = useStateContext();
 const [isEdit, setIsEdit]=useState(true)
const user=JSON.parse(localStorage.getItem("user"))
  const [values, setValues] = useState({
    name: "",
    email: "",
    currentpassword: "",
    newpassword: "",
    contact: "",
    schoolName: "",
    address: "",
    logoImage: null,
    image: null,
    Sign: null,
    feeMessage: "",
    admissionMessage: "",
    registrationMessage: "",
    state: "",
    city: "",
    pincode: "",
    schoolCode:"",
  });

  const getAdminData=async()=>{
    try {
      const response=await getAdminInfo()
      if(response?.success){
        const freshAdminData=response?.admin

        // Update localStorage with fresh server data
        const existingUser = JSON.parse(localStorage.getItem("user")) || {};
        const updatedUser = {
          ...existingUser,
          schoolCode: freshAdminData?.schoolCode,
          address: freshAdminData?.address,
          email: freshAdminData?.email,
          fullName: freshAdminData?.fullName,
          contact: freshAdminData?.contact,
          schoolName: freshAdminData?.schoolName,
          schoolState: freshAdminData?.schoolState,
          schoolCity: freshAdminData?.schoolCity,
          pincode: freshAdminData?.pincode,
          feeMessage: freshAdminData?.feeMessage,
          admissionMessage: freshAdminData?.admissionMessage,
          registrationMessage: freshAdminData?.registrationMessage,
          image: freshAdminData?.image,
          logoImage: freshAdminData?.logoImage,
        };
        localStorage.setItem("user", JSON.stringify(updatedUser));

        setValues((preV)=>(
          {
            ...preV,
            address:freshAdminData?.address,
            email:freshAdminData?.email,
            name: freshAdminData?.fullName,
            password: freshAdminData?.newPassword,
            contact: freshAdminData?.contact,
            schoolName: freshAdminData?.schoolName,
            schoolCode: freshAdminData?.schoolCode,
            logoImage: freshAdminData?.image?.url,
            feeMessage:freshAdminData?.feeMessage,
            admissionMessage: freshAdminData?.admissionMessage,
            registrationMessage: freshAdminData?.registrationMessage,
            state:freshAdminData?.schoolState,
            city: freshAdminData?.schoolCity,
            pincode:freshAdminData?.pincode,
          }
        ))
      }
    } catch (error) {
      console.log("error",error)
    }
  }

  useEffect(()=>{
    getAdminData()
  },[])

  const handleSubmit = async () => {
    // debugger
    setIsLoader(true);
const payload={
  email:values?.email|| "",
  schoolName:values?.schoolName|| "",
  fullName:values?.name|| "",
  contact:values?.contact|| "",
  address:values?.address|| "",
  pincode:values?.pincode|| "",
  schoolState:values?.state|| "",
  schoolCity:values?.city|| "",
  schoolCode:values?.schoolCode|| "",
  admissionMessage:values?.admissionMessage|| "",
  registrationMessage:values?.registrationMessage|| "",
  feeMessage:values?.feeMessage || "",
  newPassword:values?.newpassword|| "",
  currentPassword:values?.currentpassword || "",
  logoImage:values?.logoImage,
  image:values?.image,
}
    const formDataToSend = new FormData();
Object.entries(payload).forEach(([key, value]) => {
  if ((key === "logoImage" || key === "image") && value) {
    formDataToSend.append(key, value);
  } else {
    formDataToSend.append(key, String(value ?? ""));
  }
});
    // Object.entries(payload).forEach(([key, value]) => {
    //   if (key === "logoImage" && value) {
    //     formDataToSend.append(key, value);
    //   } else {
    //     formDataToSend.append(key, String(value));
    //   }
    // });

    try {

      const response = await updateAdmin(formDataToSend)
      if(response?.success){
        // Update localStorage with the new user data
        const existingUser = JSON.parse(localStorage.getItem("user")) || {};
        const updatedUser = {
          ...existingUser,
          schoolCode: values?.schoolCode,
          address: values?.address,
          email: values?.email,
          fullName: values?.name,
          contact: values?.contact,
          schoolName: values?.schoolName,
          schoolState: values?.state,
          schoolCity: values?.city,
          pincode: values?.pincode,
          feeMessage: values?.feeMessage,
          admissionMessage: values?.admissionMessage,
          registrationMessage: values?.registrationMessage,
        };
        localStorage.setItem("user", JSON.stringify(updatedUser));

        setIsEdit(true)
        getAdminData()
        toast?.success(response?.message)
      }
      else{
        toast?.error(response?.message)
      }
      console.log("response",response)
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsLoader(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setValues({ ...values, logoImage: file });
    }
  };
  const handleImageChangeADmin = (e) => {
    const file = e.target.files[0];
    if (file) {
      setValues({ ...values, image: file });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
  };

  const handleClick=(props)=>{
   
setIsEdit(false)
if(props==="Update"){
  handleSubmit()

}
  }
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <PageHeaderWithBreadcrumb breadcrumbItems={BreadcrumbList.admission} title="Admin Profile"/>

      {/* Modern Profile Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-800 dark:to-purple-800 rounded-2xl p-6 mb-6 text-white shadow-xl">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
              {values.logoImage ? (
                <img
                  src={values.logoImage}
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-2xl sm:text-3xl font-bold">
                  {values.name?.charAt(0) || 'A'}
                </span>
              )}
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-400 rounded-full border-2 border-white"></div>
          </div>
          <div className="text-center sm:text-left flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">{values.name || 'Admin User'}</h1>
            <p className="text-blue-100 mb-1">{values.schoolName}</p>
            <p className="text-blue-200 text-sm">{values.email}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsEdit(!isEdit)}
              className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-all duration-200 flex items-center gap-2"
            >
              <span className="text-sm font-medium">{isEdit ? 'Edit Profile' : 'Cancel Edit'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Modern Form Container */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Profile Information</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your account details and preferences</p>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {/* Basic Information */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
            <ReactInput
              type="text"
              name="name"
              required={false}
              onChange={handleChange}
              value={values.name}
              disabled={isEdit}
              className={`w-full px-4 py-3 rounded-lg border ${isEdit ? 'bg-gray-50 border-gray-200' : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'} transition-all duration-200`}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">School Code</label>
            <ReactInput
              type="text"
              name="schoolCode"
              required={false}
              onChange={handleChange}
              value={values.schoolCode}
              disabled={isEdit}
              className={`w-full px-4 py-3 rounded-lg border ${isEdit ? 'bg-gray-50 border-gray-200' : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'} transition-all duration-200`}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email Address</label>
            <ReactInput
              type="email"
              name="email"
              required={false}
              onChange={handleChange}
              value={values.email}
              disabled={isEdit}
              className={`w-full px-4 py-3 rounded-lg border ${isEdit ? 'bg-gray-50 border-gray-200' : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'} transition-all duration-200`}
            />
          </div>

{!isEdit &&

(<>
  <ReactInput
  type="text"
  name="currentpassword"
  required={false}
  label="Current Password"
  onChange={handleChange}
  value={values.currentpassword}
  disabled={isEdit}
/>
<ReactInput
  type="text"
  name="newpassword"
  required={false}
  label="New Password"
  onChange={handleChange}
  value={values.newpassword}
  disabled={isEdit}
/>
</>
)}
 
  <ReactInput
    type="text"
    name="contact"
    required={false}
    label="Contact"
    onChange={handleChange}
    value={values.contact}
    disabled={isEdit}
  />
  <ReactInput
    type="text"
    name="alternateNo."
    required={false}
    label="Alt Number"
    onChange={handleChange}
    value={values["alternateNo."]}
    disabled={isEdit}
  />
  <ReactInput
    type="text"
    name="schoolName"
    required={false}
    label="School Name"
    onChange={handleChange}
    value={values.schoolName}
    disabled={isEdit}
  />
  
  <ReactInput
    type="text"
    name="feeMessage"
    required={false}
    label="Fee Message"
    onChange={handleChange}
    value={values.feeMessage}
    disabled={isEdit}
  />
  <ReactInput
    type="text"
    name="admissionMessage"
    required={false}
    label="Admission Message"
    onChange={handleChange}
    value={values.admissionMessage}
    disabled={isEdit}
  />
  <ReactInput
    type="text"
    name="registrationMessage"
    required={false}
    label="Registration Message"
    onChange={handleChange}
    value={values.registrationMessage}
    disabled={isEdit}
  />
  <ReactInput
    type="text"
    name="address"
    required={false}
    label="Address"
    onChange={handleChange}
    value={values.address}
    disabled={isEdit}
  />
  <ReactInput
    type="text"
    name="state"
    required={false}
    label="State"
    onChange={handleChange}
    value={values.state}
    disabled={isEdit}
  />
  <ReactInput
    type="text"
    name="city"
    required={false}
    label="City"
    onChange={handleChange}
    value={values.city}
    disabled={isEdit}
  />
  <ReactInput
    type="text"
    name="pincode"
    required={false}
    label="Pincode"
    onChange={handleChange}
    value={values.pincode}
    disabled={isEdit}
  />
  <ReactInput
    type="file"
    name="logoImage"
    accept="image/*"
    label="Shooo logo"
    onChange={handleImageChange}
  />
  {values.logoImage && (
    <img
      src={user?.logoImage?.url}
      alt="Logo Preview"
      className="w-10 h-10 object-cover rounded-md"
    />
  )}
  <ReactInput
    type="file"
    name="image"
    accept="image/*"
    label="Admin Photo"
    onChange={handleImageChangeADmin}
  />
  {values.image && (
    <img
      src={user?.image?.url}
      alt="Logo Preview"
      className="w-10 h-10 object-cover rounded-md"
    />
  )}
  {/* <ReactInput
    type="file"
    name="Sign"
    accept="image/*"
    label="Principal Sign"
    onChange={handleImageChange}
  /> */}
  {/* {values.Sign && (
    <img
      src={user?.Sign?.url}
      alt="Logo Preview"
      className="w-10 h-10 object-cover rounded-md"
    />
  )} */}
    </div>

    <div className="mt-4 flex justify-center gap-2">
      <Button name={isEdit?"Edit":"Update"}
     
        width="full" onClick={()=>handleClick(isEdit?"Edit":"Update")} />
      {!isEdit && <Button name="Cancel" color="gray" width="full"  onClick={()=>setIsEdit(true)}/>}
    </div>
  </div>
</div>
  );
}

export default AdminUser;
