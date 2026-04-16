import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useStateContext } from "../contexts/ContextProvider";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Heading2 from "../Dynamic/Heading2";
import Modal from "../Dynamic/Modal";
import Tables from "../Dynamic/Tables";
import Button from "../Dynamic/utils/Button";
import PageHeaderWithBreadcrumb from "../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../Dynamic/BreadcrumbList";
import { AdminGetAllClasses } from "../Network/AdminApi";
// const authToken = Cookies.get("token");

const Assignments = () => {
  const authToken = localStorage.getItem("token");
const Api_Create =
  "https://api.digitalvidyasaarthi.in/api/v1/adminRoute/createAssignment";

  const [modalOpen, setModalOpen] = useState(false);

  const handleOpenModal = () => {
    setModalOpen(true);
  };
  
  const [classData, setClassData] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [loading, setLoading] = useState(false);
  // const { teacherRoleData } = useStateContext();
 
  const teacherDetails = JSON.parse(localStorage.getItem("user"));
  const [assignmentDeleted, setAssignmentDeleted] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    dueDate: "",
    className: "",
    section: [],
    subject: [],
    image: null,
  });
  const [assignmentData, setAssignmentsData] = useState([]);
  const [shouldFetchData, setShouldFetchData] = useState(false);
  // useEffect(() => {
  //   axios
  //     .get(
  //       "https://dvsserver.onrender.com/api/v1/adminRoute/getAllClasses",
  //       {
  //         withCredentials: true,
  //         headers: {
  //           Authorization: `Bearer ${authToken}`,
  //         },
  //       }
  //     )
  //     .then((response) => {
  //       const { classList } = response.data;
      
  //       setClassData(classList);
  //     })
  //     .catch((error) => {
  //       console.error("Error fetching class data:", error);
  //     });
  // }, [authToken]);

   const getAllClass = async () => {
     try {
       const response = await AdminGetAllClasses();
       if (response?.success) {
         let classes = response.classes;
         setClassData(classes.sort((a, b) => a - b));
       }
     } catch (error) {
       console.log("error", error);
     }
   };
 
   useEffect(() => {
     getAllClass();
   }, []);

  const handleSubjectChange = (e) => {
    setSelectedSubject(e.target.value);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFormData({ ...formData, image: file });
  };


  const handleSubmit = (e) => {
    e.preventDefault();
    const formDataToSend = new FormData();
    formDataToSend.append("title", formData.title);
    formDataToSend.append("description", formData.description);
    formDataToSend.append("dueDate", new Date().toISOString().split("T")[0]);
    
    formDataToSend.append("image", formData.image);
   
    formDataToSend.append("className", teacherDetails.classTeacher);
   
    formDataToSend.append("section", teacherDetails.section);
    
    formDataToSend.append("subject", selectedSubject);
    setLoading(true);
    axios
      .post(Api_Create, formDataToSend, {
        withCredentials: true,
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "multipart/form-data",
        },
      })
      .then((response) => {
        setFormData({
          title: "",
          description: "",
          dueDate: "",
          className: "",
          section: "",
          subject: "",
          image: null,
        });
        setModalOpen(false);
        setShouldFetchData(!shouldFetchData);
       
        setSelectedSubject("");
        setLoading(false);
        toast.success("Created successfully");
      })
      .catch((error) => {
        setLoading(false);
    
        if (error.response && error.response.data && error.response.data.message) {
            toast.error(`Error: ${error.response.data.message}`);
        } else {
            toast.error("Error: Something went wrong!");
        }
        console.error("Error creating assignment:", error);
    });

  };


  useEffect(() => {
    axios
      .get(
        "https://api.digitalvidyasaarthi.in/api/v1/teacher/getAllAssignment",
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      )
      .then((response) => {
        const { allAssignment } = response.data;
        setAssignmentsData(allAssignment);
      })
      .catch((error) => {
        console.error("Error fetching class data:", error);
      });
  }, [shouldFetchData, assignmentDeleted]);

  const handleDeleteAssignment = (index) => {
    const assignmentId = assignmentData[index]._id;
    axios
      .delete(
        "https://api.digitalvidyasaarthi.in/api/v1/adminRoute/deleteAssignment/" +
          assignmentId,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      )
      .then(() => {
        setAssignmentDeleted(!assignmentDeleted);
        const updatedAssignments = [...assignmentData];
        updatedAssignments.splice(index, 1);
        setAssignmentsData(updatedAssignments);
        toast.success("Deleted Assignment")
      })
      .catch((error) => {
        console.error("Error deleting assignment:", error);
      });
  };

  const THEAD = [
   
    "Title",
    "Description",
    "Date",
    "Class",
    "Section",
    "Subject",
    "File",
    "Actions",
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6">
      {/* Header Section */}
      <div className="mb-6">
        <PageHeaderWithBreadcrumb
          breadcrumbItems={BreadcrumbList.teacherDashboard}
          title="Homework Assignments"
        />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Assignments</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{assignmentData.length}</p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
              <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Class</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{teacherDetails?.classTeacher || 'N/A'}</p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full">
              <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Section</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{teacherDetails?.section || 'N/A'}</p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
              <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">This Week</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {assignmentData.filter(a => {
                  const assignmentDate = new Date(a.dueDate);
                  const now = new Date();
                  const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
                  return assignmentDate >= now && assignmentDate <= weekFromNow;
                }).length}
              </p>
            </div>
            <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full">
              <svg className="w-6 h-6 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Create Assignment Button */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Assignment Management
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Create and manage homework assignments for your students
            </p>
          </div>
          <Button
            name="Create New Assignment"
            onClick={handleOpenModal}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg"
          />
        </div>
      </div>
   
   
      <Modal isOpen={modalOpen} setIsOpen={setModalOpen} title={"Create New Assignment"}>
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-6 rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Subject Selection */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Subject <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedSubject}
                onChange={handleSubjectChange}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
              >
                <option value="">Select Subject</option>
                {classData
                  .filter((classItem) => classItem.className === teacherDetails.classTeacher)
                  .flatMap((classItem) => {
                    if (classItem?.subjects && typeof classItem.subjects === 'string') {
                      return classItem.subjects.split(",").map((subject, index) => (
                        <option key={index} value={subject.trim()}>
                          {subject.trim()}
                        </option>
                      ));
                    }
                    return [];
                  })}
              </select>
            </div>

            {/* Title */}
            <div className="md:col-span-2">
              <label
                htmlFor="title"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Assignment Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="title"
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="Enter assignment title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                required
              />
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="description"
                rows="4"
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
                placeholder="Enter assignment description and instructions"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                required
              />
            </div>

            {/* File Upload */}
            <div className="md:col-span-2">
              <label
                htmlFor="pdfFile"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Upload Assignment File (PDF)
              </label>
              <div className="relative">
                <input
                  type="file"
                  accept=".pdf"
                  id="pdfFile"
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  onChange={handleFileChange}
                />
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  Upload a PDF file containing the assignment details or questions.
                </p>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="mt-8 flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
            >
              Cancel
            </button>
            <Button
              name={loading ? "Creating..." : "Create Assignment"}
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
        </form>
      </Modal>
    
     
      {/* Assignments Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            All Assignments
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Manage your created assignments
          </p>
        </div>

        {assignmentData.length > 0 ? (
          <Tables
            thead={THEAD}
            tbody={assignmentData.map((val, index) => ({
              "Title": (
                <div className="font-medium text-gray-900 dark:text-white">
                  {val?.title}
                </div>
              ),
              "Description": (
                <div className="text-sm text-gray-600 dark:text-gray-400 max-w-xs truncate">
                  {val?.description}
                </div>
              ),
              "Date": (
                <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-md text-sm font-medium">
                  {new Date(val.dueDate).toLocaleDateString("en-GB")}
                </span>
              ),
              "Class": (
                <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-md text-sm font-medium">
                  {val?.className}
                </span>
              ),
              "Section": (
                <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-md text-sm font-medium">
                  {val?.section}
                </span>
              ),
              "Subject": (
                <span className="px-2 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-md text-sm font-medium">
                  {val?.subject}
                </span>
              ),
              "File": val?.file?.url ? (
                <a
                  href={val.file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-3 py-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-900/50 transition-colors duration-200 text-sm font-medium"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  View File
                </a>
              ) : (
                <span className="text-gray-400 dark:text-gray-500 text-sm">No file</span>
              ),
              "Actions": (
                <button
                  onClick={() => handleDeleteAssignment(index)}
                  className="inline-flex items-center px-3 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors duration-200 text-sm font-medium"
                  title="Delete Assignment"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Delete
                </button>
              )
            }))}
          />
        ) : (
          <div className="p-8 text-center">
            <svg className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No assignments yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Get started by creating your first assignment for students.
            </p>
            <Button
              name="Create First Assignment"
              onClick={handleOpenModal}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Assignments;
