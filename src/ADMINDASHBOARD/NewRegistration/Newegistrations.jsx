import React, { useEffect, useState, useRef } from "react";
import { useStateContext } from "../../contexts/ContextProvider.js";
import { motion, AnimatePresence } from "framer-motion";
import NoDataFound from "../../NoDataFound.jsx";

import RegForm from "./RegForm.jsx";

import { toast } from "react-toastify";
import { StudentDeleteRegistrations, StudentgetRegistrations, StudentApproveAdmissions } from "../../Network/AdminApi.js"; // Import your Approve Admissions API
import { useReactToPrint } from 'react-to-print';
import { Modal } from "@mui/material";

import { Box } from "@mui/material";
import { AiFillDelete, AiFillEye, AiOutlineDownload, AiOutlineFilter, AiOutlineSearch } from 'react-icons/ai';
import { FiDownload, FiFilter, FiSearch, FiRefreshCw, FiUsers, FiFileText, FiCalendar, FiDollarSign, FiPhone, FiMail, FiMapPin, FiUser, FiUserCheck, FiUserX, FiEdit3, FiTrash2, FiEye, FiPrinter, FiShare2 } from 'react-icons/fi';
import { BsFileEarmarkPdf, BsFileEarmarkExcel, BsGenderMale, BsGenderFemale, BsCalendar3, BsPersonFill, BsPersonCheck, BsPersonX, BsClipboardCheck, BsClipboardData } from 'react-icons/bs';
import { MdClass, MdSchool, MdPhone, MdEmail, MdLocationOn, MdPerson, MdPersonAdd, MdPersonRemove, MdEdit, MdDelete, MdVisibility, MdPrint, MdShare, MdFilterList, MdSearch, MdRefresh, MdDownload, MdFileDownload, MdTableChart } from 'react-icons/md';
import Button from "../../Dynamic/utils/Button.jsx";
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

import Table from "../../Dynamic/Table.jsx";
import Breadcrumbs from "../../components/Breadcrumbs .jsx";
import moment from "moment";
import { handleShareRegistration } from "../../Dynamic/utils/Message.jsx";
import PageHeaderWithBreadcrumb from "../../Dynamic/PageHeaderWithBreadcrumb.jsx";
import BreadcrumbList from "../../Dynamic/BreadcrumbList.jsx";
const uploadPDF = async (pdfBlob) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            // Simulate a successful upload and return a dummy URL
            const dummyURL = "https://example.com/your-uploaded-pdf.pdf"; // Replace with your URL
            resolve(dummyURL);
        }, 1500); // Simulate upload delay
    });
};

const MobileRegistrationCard = ({ student, onClose, handleDelete }) => {
    const user = JSON.parse(localStorage.getItem("user"))
    const componentPDF = useRef();
    const handlePrint = useReactToPrint({
        content: () => componentPDF.current,
        documentTitle: `Registration_${student.studentFullName}`,
        onAfterPrint: () => toast.success("PDF Downloaded Successfully!"),
    });

    return (
        <Modal
            open={true}
            onClose={onClose}
            aria-labelledby="mobile-registration-modal"
            aria-describedby="mobile-registration-modal-description"
        >
            <Box
                sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '90%', // Mobile ke liye width 90% rakhi hai
                    maxWidth: 350, // Maximum width ko aur chhota kiya
                    bgcolor: 'background.paper',
                    border: '1px solid #000', // Border thickness reduced
                    boxShadow: 24,
                    p: 1, // Padding aur bhi reduce kiya
                    overflowY: 'auto', // Scrolling enable hai
                    maxHeight: '90vh', // Maximum height to fit within the screen
                }}
            >
                <div ref={componentPDF} 
                // style={{ width: "100%" }}
                >
                    <div className="max-w-lg mx-auto p-1 border border-black bg-yellow-100 mt-2">
                        <div 
                        className="relative"
                        >

                            <div className="absolute top-0 left-0 flex justify-between h-[60px] w-[60px] object-cover">
                                <img
                                    className="w-full h-full"
                                    src={user?.image?.url || "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTUW0u5Eiiy3oM6wcpeEE6sXCzlh8G-tX1_Iw&s"}
                                    alt="school logo"
                                />
                            </div>

                            <div className="absolute top-0 right-0 text-sm">
                                <span>Reg.No. {student?.registrationNumber}</span>
                            </div>
                        </div>
                        <div className="text-center font-bold text-md mb-2 w-[60%] mx-auto mt-4">
                            {user?.schoolName}
                            <p className="text-xs text-gray-700">{user?.address}</p>
                            <p className="text-xs text-gray-700">Mobile No. : {user?.contact || "N/A"}</p>
                            <div className="text-center text-xs mb-2">Registration Receipt</div>
                        </div>
                        <div className="mb-2">
                            <div className="flex justify-between border-b-1 border-black border-dashed text-xs">
                            <span>Reg. Date : {moment(student?.createdAt ).format("DD-MMM-YYYY")||"N/A"} </span>
                                <span>Session : 2024-25</span>
                            </div>
                        </div>
                        <div className="flex flex-col space-y-1 text-xs">
                            <span>Student's Name : {student?.studentFullName}</span>
                            <span>Guardian's Name : {student?.guardianName}</span>
                            <span>Email: {student?.studentEmail}</span>
                            <span>Gender: {student?.gender}</span>
                            <span>Class : {student?.registerClass}</span>
                            <span>Mob : {student?.mobileNumber}</span>
                            <span>Address : {student?.studentAddress}</span>
                        </div>

                        {/* Payment Details Table */}
                        <div className="my-2">
                            <table className="w-full mb-2 text-xs">
                                <thead>
                                    <tr>
                                        <th className="border border-black p-1">Sr. No.</th>
                                        <th className="border border-black p-1">Particulars</th>
                                        <th className="border border-black p-1">Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td className="border border-black p-1 text-center">1</td>
                                        <td className="border border-black p-1 text-center">
                                            Registration Fee
                                        </td>
                                        <td className="border border-black p-1 text-center">
                                            {student?.amount}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <div className="flex justify-end mb-2 text-xs">
                            <span>{student?.amount}/-</span>
                        </div>

                        {/* Signatures */}
                        <div className="flex justify-between mb-2 my-4 text-xs">
                            <span>Signature of Centre Head</span>
                            <span>Signature of Student</span>
                        </div>

                        {/* Footer Note */}
                        <div className="text-center text-[10px]">
                            All above mentioned Amount once paid are non-refundable in any case
                            whatsoever.
                        </div>
                    </div>
                </div>

                {/* Buttons */}
                <div className="mt-2 flex justify-between gap-3">
                    <Button name="Print" onClick={handlePrint} width="full" />
                    <Button name="Share " onClick={()=> handleShareRegistration(student, user)} width="full" />
                    {/* <Button name="Share " onClick={()=>handleWhatsAppSharePDF(student)} width="full" /> */}
                    <Button name="Close" onClick={onClose} width="full" color="#607093" />
                </div>
            </Box>
        </Modal>
    );
};

const Newegistrations = () => {
   const [reload,setReload]=useState(false)

    const { currentColor, setIsLoader } = useStateContext();
    const [registrationData, setRegistrationData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const isMobile = window.innerWidth <= 768;
    const tableRef = useRef();
    const [selectedRegistration, setSelectedRegistration] = useState(null); // For mobile modal

    // NEW: State to hold selected registration numbers
    const [selectedRegistrations, setSelectedRegistrations] = useState([]);

    // NEW: State to track if all are selected
    const [selectAll, setSelectAll] = useState(false);

    // Filter and Search States
    const [searchTerm, setSearchTerm] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState({
        class: '',
        gender: '',
        dateRange: { start: '', end: '' },
        amountRange: { min: '', max: '' }
    });

    // Export functionality
    const exportToExcel = () => {
        const dataToExport = filteredData.map((student, index) => ({
            'S.No': index + 1,
            'Registration No': student.registrationNumber,
            'Student Name': student.studentFullName,
            'Father Name': student.fatherName,
            'Gender': student.gender,
            'Class': student.registerClass,
            'Mobile': student.mobileNumber,
            'Email': student.studentEmail,
            'Address': student.studentAddress,
            'Registration Fee': student.amount,
            'Date': moment(student.createdAt).format('DD/MM/YYYY')
        }));

        const ws = XLSX.utils.json_to_sheet(dataToExport);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Registrations');
        XLSX.writeFile(wb, `Registrations_${moment().format('DD-MM-YYYY')}.xlsx`);
        toast.success('Excel file downloaded successfully!');
    };

    const exportToPDF = () => {
        const doc = new jsPDF();

        // Add title
        doc.setFontSize(20);
        doc.text('Registration Report', 14, 22);

        // Add date
        doc.setFontSize(12);
        doc.text(`Generated on: ${moment().format('DD/MM/YYYY HH:mm')}`, 14, 32);

        // Prepare table data
        const tableData = filteredData.map((student, index) => [
            index + 1,
            student.registrationNumber,
            student.studentFullName,
            student.fatherName,
            student.gender,
            student.registerClass,
            student.mobileNumber,
            student.amount
        ]);

        // Add table
        doc.autoTable({
            head: [['S.No', 'Reg No', 'Name', 'Father', 'Gender', 'Class', 'Mobile', 'Fee']],
            body: tableData,
            startY: 40,
            styles: { fontSize: 8 },
            headStyles: { fillColor: [41, 128, 185] }
        });

        doc.save(`Registrations_${moment().format('DD-MM-YYYY')}.pdf`);
        toast.success('PDF file downloaded successfully!');
    };

    // Filter and search logic
    const applyFilters = () => {
        let filtered = [...registrationData];

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(student =>
                student.studentFullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                student.registrationNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                student.fatherName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                student.mobileNumber?.includes(searchTerm) ||
                student.studentEmail?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Class filter
        if (filters.class) {
            filtered = filtered.filter(student => student.registerClass === filters.class);
        }

        // Gender filter
        if (filters.gender) {
            filtered = filtered.filter(student => student.gender === filters.gender);
        }

        // Date range filter
        if (filters.dateRange.start && filters.dateRange.end) {
            filtered = filtered.filter(student => {
                const studentDate = moment(student.createdAt);
                return studentDate.isBetween(filters.dateRange.start, filters.dateRange.end, 'day', '[]');
            });
        }

        // Amount range filter
        if (filters.amountRange.min || filters.amountRange.max) {
            filtered = filtered.filter(student => {
                const amount = parseFloat(student.amount);
                const min = filters.amountRange.min ? parseFloat(filters.amountRange.min) : 0;
                const max = filters.amountRange.max ? parseFloat(filters.amountRange.max) : Infinity;
                return amount >= min && amount <= max;
            });
        }

        setFilteredData(filtered);
    };

    const resetFilters = () => {
        setSearchTerm('');
        setFilters({
            class: '',
            gender: '',
            dateRange: { start: '', end: '' },
            amountRange: { min: '', max: '' }
        });
        setFilteredData(registrationData);
    };

    const getREg = async () => {
        setIsLoader(true)
       try {
        const response = await StudentgetRegistrations();

        if (response.success) {
            setIsLoader(false)
            setRegistrationData([]);
            setRegistrationData(response?.data || []);
            setFilteredData(response?.data || []);

        } else {

            toast.error(response.message)

        }

       } catch (error) {
        console.log("error",error)
       }
       finally{
        setIsLoader(false)
    }
    };

    const handleSelectAllChange = () => {
        setSelectAll(!selectAll);

        if (!selectAll) {
            // Select all
            const allRegistrationNumbers = registrationData?.map((student) => student.registrationNumber);
            setSelectedRegistrations(allRegistrationNumbers);
        } else {
            // Unselect all
            setSelectedRegistrations([]);
        }
    };

    const THEAD = [
        {
            id: "select", label: (
                <input
                    type="checkbox"
                    checked={selectAll}
                    onChange={handleSelectAllChange}
                />
            )
        }, // New column for checkbox
        { id: "SN", label: "S No." },
        { id: "registrationNumber", label: "Registration No" },
        { id: "studentFullName", label: "Name" },
        { id: "fatherName", label: "Father Name" },
        { id: "gender", label: "Gender" },
        { id: "registerClass", label: "Class" },
        { id: "mobileNumber", label: "Contact" },
        { id: "amount", label: "Reg. Fee" },
        { id: "action", label: "Action" },
    ];

    const handleCheckboxChange = (registrationNumber) => {
        setSelectedRegistrations((prevSelected) => {
            if (prevSelected.includes(registrationNumber)) {
                return prevSelected.filter((regNum) => regNum !== registrationNumber); // Unselect
            } else {
                return [...prevSelected, registrationNumber]; // Select
            }
        });
    };

    const tBody = filteredData?.map((val, ind) => ({
        select: (
            <input
                type="checkbox"
                checked={selectedRegistrations.includes(val.registrationNumber)}
                onChange={() => handleCheckboxChange(val.registrationNumber)}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
            />
        ),
        "SN": ind + 1,
        registrationNumber: (
            <div className="flex items-center space-x-2">
                <span className="text-blue-600 font-semibold">{val.registrationNumber}</span>
                <div className="flex items-center space-x-1">
                    {val.gender === 'Male' ? (
                        <BsGenderMale className="text-blue-500 text-sm" />
                    ) : (
                        <BsGenderFemale className="text-pink-500 text-sm" />
                    )}
                </div>
            </div>
        ),
        studentFullName: (
            <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                    {val.studentFullName?.charAt(0)?.toUpperCase()}
                </div>
                <span className="font-medium text-gray-900">{val.studentFullName}</span>
            </div>
        ),
        fatherName: val.fatherName,
        gender: (
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                val.gender === 'Male'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-pink-100 text-pink-800'
            }`}>
                {val.gender}
            </span>
        ),
        registerClass: (
            <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                {val.registerClass}
            </span>
        ),
        mobileNumber: (
            <div className="flex items-center space-x-1">
                <FiPhone className="text-gray-400 text-sm" />
                <span>{val.mobileNumber}</span>
            </div>
        ),
        amount: (
            <span className="font-semibold text-green-600">₹{val.amount}</span>
        ),
        action: (
            <div className="flex items-center space-x-2">
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setSelectedRegistration(val)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="View Details"
                >
                    <FiEye className="text-lg" />
                </motion.button>
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleDelete(val.registrationNumber)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete Registration"
                >
                    <FiTrash2 className="text-lg" />
                </motion.button>
            </div>
        )
    }));

    useEffect(() => {
        getREg();
    }, [reload]);

    // Apply filters when search term or filters change
    useEffect(() => {
        applyFilters();
    }, [searchTerm, filters, registrationData]);

    // Update selectAll when registrationData or selectedRegistrations changes
    useEffect(() => {
        if (filteredData?.length > 0) {
            setSelectAll(selectedRegistrations.length === filteredData?.length);
        } else {
            setSelectAll(false);
        }
    }, [filteredData, selectedRegistrations]);

    // const handlePrint = useReactToPrint({
    //     content: () => tableRef.current,
    // });

    const handleDelete = async (registrationNumber) => {
        const ConfirmToast = ({ closeToast }) => (
            <div style={{ marginTop: '100px' }}>
                <p>Are you sure you want to delete this student?</p>
                <button
                    className="text-red-700 font-bold text-xl"
                    onClick={async () => {
                        try {
                            // setLoading(true);
                            setIsLoader(true)
                            const response = await StudentDeleteRegistrations(registrationNumber);
                          
                            if (response) {
                                setIsLoader(false)
                                // setLoading(false);
                                getREg();
                            }
                        } catch (error) {
                            console.log(error);
                        } finally {
                            closeToast(); // Close the toast after the operation
                        }
                    }}
                    style={{ marginRight: "10px" }}
                >
                    Yes
                </button>
                <button onClick={closeToast} className="text-green-800 text-xl">
                    No
                </button>
            </div>
        );

        toast(<ConfirmToast />);
    };

    const handleApproveAdmissions = async () => {
        if (selectedRegistrations.length === 0) {
            toast.warn("Please select at least one registration to approve.");
            return;
        }

        const payload = {
            students: registrationData
                .filter(student => selectedRegistrations.includes(student.registrationNumber))
                .map(student => ({
                    registrationNumber: student.registrationNumber,
                    studentFullName: student.studentFullName,
                    guardianName: student.guardianName,
                    gender: student.gender,
                    registerClass: student.registerClass,
                    mobileNumber: student.mobileNumber,
                    amount: student.amount,
                    studentEmail: student.studentEmail,
                    studentAddress: student.studentAddress,
                    // Add other student details here as needed
                })),
        };
    };

    const renderMobileCards = () => {
        return (
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {filteredData?.map((student, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 relative hover:shadow-lg transition-all duration-300"
                    >
                        {/* Header with Avatar and Actions */}
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center space-x-3">
                                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                                    {student.studentFullName?.charAt(0)?.toUpperCase()}
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">
                                        {student.studentFullName}
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        Reg: {student.registrationNumber}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    checked={selectedRegistrations.includes(student.registrationNumber)}
                                    onChange={() => handleCheckboxChange(student.registrationNumber)}
                                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        {/* Student Details */}
                        <div className="space-y-3 mb-4">
                            <div className="flex items-center space-x-2">
                                <FiUser className="text-gray-400 text-sm" />
                                <span className="text-sm text-gray-600">
                                    <strong>Father:</strong> {student.fatherName}
                                </span>
                            </div>

                            <div className="flex items-center space-x-2">
                                <MdEmail className="text-gray-400 text-sm" />
                                <span className="text-sm text-gray-600">{student.studentEmail}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <MdClass className="text-gray-400 text-sm" />
                                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                                        {student.registerClass}
                                    </span>
                                </div>

                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    student.gender === 'Male'
                                        ? 'bg-blue-100 text-blue-800'
                                        : 'bg-pink-100 text-pink-800'
                                }`}>
                                    {student.gender}
                                </span>
                            </div>

                            <div className="flex items-center space-x-2">
                                <FiPhone className="text-gray-400 text-sm" />
                                <span className="text-sm text-gray-600">{student.mobileNumber}</span>
                            </div>

                            <div className="flex items-center space-x-2">
                                <MdLocationOn className="text-gray-400 text-sm" />
                                <span className="text-sm text-gray-600 truncate">{student.studentAddress}</span>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                                <span className="text-sm text-gray-500">Registration Fee</span>
                                <span className="font-semibold text-green-600">₹{student.amount}</span>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setSelectedRegistration(student)}
                                className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                            >
                                <FiEye className="text-sm" />
                                <span>View</span>
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleDelete(student.registrationNumber)}
                                className="flex items-center space-x-2 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                            >
                                <FiTrash2 className="text-sm" />
                                <span>Delete</span>
                            </motion.button>
                        </div>
                    </motion.div>
                ))}
            </div>
        );
    };
    const BreadItem=[
        {
          title:"Registration",
          link:"/registration"
        }
      ]
    return (
        <div className="min-h-screen bg-gray-50">
            <PageHeaderWithBreadcrumb breadcrumbItems={BreadcrumbList.reg} title="Registration Management"/>

            {/* Header Actions */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6"
            >
                <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                    <div className="flex flex-col sm:flex-row gap-3">
                        <RegForm setReload={setReload} reload={reload} />
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleApproveAdmissions}
                            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                            <BsPersonCheck className="text-lg" />
                            <span>Approve Admissions</span>
                        </motion.button>
                    </div>

                    {/* Export and Filter Actions */}
                    <div className="flex flex-wrap gap-2">
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setShowFilters(!showFilters)}
                            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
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
                            onClick={() => getREg()}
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
                                        placeholder="Search by name, reg no, mobile..."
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
                                    value={filters.class}
                                    onChange={(e) => setFilters({...filters, class: e.target.value})}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="">All Classes</option>
                                    {[...new Set(registrationData.map(s => s.registerClass))].map(cls => (
                                        <option key={cls} value={cls}>{cls}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Gender Filter */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                                <select
                                    value={filters.gender}
                                    onChange={(e) => setFilters({...filters, gender: e.target.value})}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="">All Genders</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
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
                            <p className="text-blue-100">Total Registrations</p>
                            <p className="text-3xl font-bold">{registrationData.length}</p>
                        </div>
                        <FiUsers className="text-4xl text-blue-200" />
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
                            <p className="text-purple-100">Selected</p>
                            <p className="text-3xl font-bold">{selectedRegistrations.length}</p>
                        </div>
                        <BsClipboardCheck className="text-4xl text-purple-200" />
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
                            <p className="text-orange-100">Total Fees</p>
                            <p className="text-3xl font-bold">₹{filteredData.reduce((sum, s) => sum + parseFloat(s.amount || 0), 0)}</p>
                        </div>
                        <FiDollarSign className="text-4xl text-orange-200" />
                    </div>
                </motion.div>
            </div>

            {/* Data Table */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white rounded-xl shadow-sm border border-gray-200"
                ref={tableRef}
            >
                {isMobile ? (
                    <div className="p-6">
                        {filteredData && filteredData?.length > 0 ? (
                            renderMobileCards()
                        ) : (
                            <NoDataFound />
                        )}
                    </div>
                ) : (
                    filteredData && filteredData?.length > 0 ? (
                        <Table
                            isSearch={false}
                            tHead={THEAD}
                            tBody={tBody}
                        />
                    ) : (
                        <div className="p-12">
                            <NoDataFound />
                        </div>
                    )
                )}

                {selectedRegistration && (
                    <MobileRegistrationCard
                        student={selectedRegistration}
                        onClose={() => setSelectedRegistration(null)}
                        handleDelete={handleDelete}
                    />
                )}
            </motion.div>
        </div>
    );
};

export default Newegistrations;

