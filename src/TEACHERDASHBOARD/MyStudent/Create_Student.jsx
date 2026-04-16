import React, { useState, useEffect, useRef } from "react";
import { useStateContext } from "../../contexts/ContextProvider.js";
import NoDataFound from "../../NoDataFound.jsx";
import Table from "../../Dynamic/Table.jsx";
import moment from "moment/moment.js";
import { FaEdit, FaEye } from "react-icons/fa"; // Changed MdVisibility to FaEye for consistency
import { ReactSelect } from "../../Dynamic/ReactSelect/ReactSelect.jsx"; // Assuming this is your custom wrapper or react-select itself
import Breadcrumbs from "../../components/Breadcrumbs .jsx";

import {getAllStudents} from "../../Network/TeacherApi.js";
import { toast } from "react-toastify";
import StudentDetails from "../../ADMINDASHBOARD/Student/AllStudent/StudentDetails.jsx";
import PageHeaderWithBreadcrumb from "../../Dynamic/PageHeaderWithBreadcrumb.jsx";
import BreadcrumbList from "../../Dynamic/BreadcrumbList.jsx";
import EditStudent from "../../ADMINDASHBOARD/Student/AllStudent/EditStudent.jsx";
import StudentTable from "../../Dynamic/StudentTable.jsx";


function CreateStudent() {
    const session = JSON.parse(localStorage.getItem("session"))
    const { setIsLoader } = useStateContext();
    const [selectedClass, setSelectedClass] = useState(null); // Store selected class object { value: string, label: string } | null
    const [selectedSection, setSelectedSection] = useState(null); // Store selected section object { value: string, label: string } | null
    const [availableSections, setAvailableSections] = useState([]); // Sections for selected class [{ value: string, label: string }]
    const [allStudents, setAllStudents] = useState([]); // Raw student data from API
    const [filteredData, setFilteredData] = useState([]); // Filtered student data for display
    const [isEditing, setIsEditing] = useState(false);
    
   const [studentToEdit, setStudentToEdit] = useState(null);
     const [studentToView, setStudentToView] = useState(null);
    const user = JSON.parse(localStorage.getItem("user"));
     const param = {
            class: user?.classTeacher,
            section: user?.section
        }


    const allStudent = async () => {
        setIsLoader(true)
        try {
            const response = await getAllStudents(param,session);

            if (response?.success) {
                setIsLoader(false)
                // setSubmittedData(response?.students?.data);
                const students = response?.students?.data?.reverse() || [];
                setAllStudents(students); 
            } else {
                toast.error(response?.message);

            }
        } catch (error) {
            console.log("error", error);

        }
        finally {
            setIsLoader(false)
        }
    };
      useEffect(() => {
        allStudent();
    }, []);
    useEffect(() => {
        let filtered = allStudents;

        if (selectedClass) {
            filtered = filtered.filter(student => student.class === selectedClass);
        }

        if (selectedSection) {
            filtered = filtered.filter(student => student.section === selectedSection);
        }

        setFilteredData(filtered);
    }, [selectedClass, selectedSection, allStudents]);

    const handleClassChange = (e) => {
      const selectedClassName = e.target.value;
      setSelectedClass(selectedClassName);
     
     
    };
    const handleSectionChange = (e) => {
      setSelectedSection(e.target.value); // Update the selectedSection state
    };
  
 
    const handleViewClick = (student) => {
        setStudentToView(student); // Set the student to view
        setIsEditing(false);       // Ensure edit mode is off
    };

  

    const handleCloseView = () => {
        setStudentToView(null);
    };
    const handleEditClick = (student) => {
        setStudentToEdit(student);
        setIsEditing(true);
        setStudentToView(null);
      };
      const handleCloseEdit = (shouldRefetch = false) => {
        setIsEditing(false);
        setStudentToEdit(null);
        if (shouldRefetch) {
            allStudent();
        }
      };

    const THEAD = [
        { id: "SN", label: "S No.", width: "5" },
        { id: "photo", label: "Photo", width: "7" },
        { id: "admissionNo", label: "Admission No" },
        { id: "name", label: "Name" },
        // { id: "email", label: "Email" },
        { id: "fatherName", label: "Father Name" },
        // { id: "class", label: "Class" },
        { id: "dateOfBirth", label: "DOB" },
        { id: "contact", label: "Contact" },
        // { id: "gender", label: "Gender" },
        { id: "address", label: "Address" },
        { id: "action", label: "Action" },
    ];

    const tBody = filteredData?.map((student, ind) => ({
        SN: ind + 1,
        photo: (
            <div className="flex justify-center">
                {student?.studentImage?.url ? (
                    <img
                        src={student.studentImage.url}
                        alt={`${student.studentName || 'Student'} photo`}
                        className="w-10 h-10 object-cover rounded-full border-2 border-gray-200 dark:border-gray-600 shadow-sm hover:shadow-md transition-shadow duration-200"
                        onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                        }}
                    />
                ) : null}
                <div
                    className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full border-2 border-gray-200 dark:border-gray-600 shadow-sm hover:shadow-md transition-shadow duration-200 flex items-center justify-center text-white font-semibold text-sm"
                    style={{ display: student?.studentImage?.url ? 'none' : 'flex' }}
                >
                    {student.studentName?.charAt(0)?.toUpperCase() || '?'}
                </div>
            </div>
        ),
        admissionNo: (
            <span className="px-2 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-semibold rounded-md text-sm">
                {student.admissionNumber || 'N/A'}
            </span>
        ),
        name: (
            <div className="font-medium text-gray-900 dark:text-white">
                {student.studentName || 'N/A'}
            </div>
        ),
        // email: student.email || 'N/A',
        fatherName: student.fatherName || 'N/A',
        // class: <span>{student.class || 'N/A'} - {student?.section || 'N/A'}</span>,
        dateOfBirth: student.dateOfBirth ? moment(student.dateOfBirth).format("DD-MMM-YYYY") : 'N/A',
        contact: student.contact || 'N/A',
        address: student.address || 'N/A',
        // gender: student.gender || 'N/A',
        // status: (
        //     <button
        //         onClick={() => handleToggleStatus(student?.studentId, student.status)}
        //         title={student.status === "active" ? "Deactivate Student" : "Activate Student"}
        //         className={`p-1 rounded-full text-2xl ${
        //           student.status === "active" ? "text-green-600 hover:text-green-800" : "text-red-600 hover:text-red-800"
        //         }`}
        //     >
        //         {student.status === "active" ? <MdToggleOn /> : <MdToggleOff />}
        //     </button>
             
        // ),
        action: (
            <div className="flex justify-center items-center gap-2">
                <button
                    title="View Details"
                    onClick={() => handleViewClick(student)}
                    className="p-2 bg-blue-100 hover:bg-blue-200 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-lg transition-colors duration-200 hover:scale-105 transform"
                >
                    <FaEye className="text-sm" />
                </button>
                <button
                    title="Edit Student"
                    onClick={() => handleEditClick(student)}
                    className="p-2 bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/30 dark:hover:bg-amber-900/50 text-amber-600 dark:text-amber-400 rounded-lg transition-colors duration-200 hover:scale-105 transform"
                >
                    <FaEdit className="text-sm" />
                </button>
            </div>
        ),
        rowClassName: student.status === "deactivated" || student.status === "inactive" ? "bg-gray-100 opacity-80" : "", // Adjust class for inactive
    }));

    if (!isEditing && !studentToView) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6">
                {/* Header Section */}
                <div className="mb-6">
                    <PageHeaderWithBreadcrumb
                        breadcrumbItems={BreadcrumbList.teacherDashboard}
                        title="My Students"
                    />
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Students</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{filteredData.length}</p>
                            </div>
                            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                                <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Class</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{user?.classTeacher || 'N/A'}</p>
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
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{user?.section || 'N/A'}</p>
                            </div>
                            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                                <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Students</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {filteredData.filter(s => s.status !== 'inactive' && s.status !== 'deactivated').length}
                                </p>
                            </div>
                            <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full">
                                <svg className="w-6 h-6 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Students Table */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                    {filteredData.length > 0 ? (
                        <StudentTable
                            tHead={THEAD}
                            tBody={tBody}
                            isSearch={true}
                            title="Student Details"
                        />
                    ) : (
                        <div className="p-8">
                            <NoDataFound message="No students found matching the criteria." />
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // View: Student Details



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



// import React, { useState, useEffect, useRef } from "react";
// import { useStateContext } from "../../contexts/ContextProvider";
// import { getStudentData_TeacherColumns } from "../../Dynamic/utils/TableUtils";
// import NoDataFound from "../../NoDataFound";
// import DynamicDataTable from "../../Dynamic/DynamicDataTable";
// import { getAllStudents } from "../../Network/TeacherApi";
// import { toast } from "react-toastify";

// function Create_Student() {
//     const { currentColor,setIsLoader  } = useStateContext();
//     const [submittedData, setSubmittedData] = useState([]);
//     const tableRef = useRef(); // Ref for printing
//     const isMobile = window.innerWidth <= 768;
//     const user = JSON.parse(localStorage.getItem("user"));
//      const param = {
//             class: user?.classTeacher,
//             section: user?.section
//         }
//         const allStudent = async () => {
//             setIsLoader(true)
//             try {
//                 const response = await getAllStudents(param);
    
//                 if (response?.success) {
//                     setIsLoader(false)
//                     setSubmittedData(response?.students?.data);
//                 } else {
//                     toast.error(response?.message);
    
//                 }
//             } catch (error) {
//                 console.log("error", error);
    
//             }
//             finally {
//                 setIsLoader(false)
//             }
//         };
//           useEffect(() => {
//             allStudent();
//         }, []);
    


//      const renderMobileStudentCards = () => {
//          return (
//              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
//                 {submittedData.map((student, index) => (
//                      <div key={index} className="bg-white rounded-lg shadow-md p-4 relative transition-transform hover:scale-105">
//                             <img
//                             src={student?.image?.url}
//                             alt="Student"
//                              className="absolute top-2 right-2 h-8 w-8 rounded-full object-cover"
//                           />
//                             <h3 className="text-lg font-semibold mb-2">{student.studentName}</h3>
//                             <p><strong>Roll No:</strong> {student.rollNo}</p>
//                             <p><strong>Adm No:</strong> {student.admissionNumber}</p>
                           
//                             <p><strong>Father's Name:</strong> {student.fatherName}</p>
//                             <p><strong>Mother's Name:</strong> {student.motherName}</p>
//                             <p><strong>Contact:</strong> {student.contact}</p>
//                         </div>
//                     ))}
//             </div>
//         );
//     };

//     return (
//         <div className="">
//           <h1 className="text-xl text-center font-bold uppercase" 
//           style={{color:currentColor}}
//           >Student</h1>
//             {/* <Heading2 title={"Students"} /> */}
//              {/* <Button name="Print" onClick={handlePrint}  /> */}
//             <div ref={tableRef}>
//             {isMobile ? (
//                    submittedData.length > 0 ? (
//                     renderMobileStudentCards()
//                     ) : (
//                        <NoDataFound />
//                      )
//                ) : (
//                     <>
//                       {submittedData.length > 0 ? (
//                             <DynamicDataTable
//                                 data={submittedData}
//                                 columns={getStudentData_TeacherColumns()}
//                                 className="w-full overflow-auto"
//                                 itemsPerPage={15}
//                             />
//                          ) : (
//                             <NoDataFound />
//                          )}
//                     </>
//                 )}
//           </div>
//         </div>
//     );
// }

// export default Create_Student;


