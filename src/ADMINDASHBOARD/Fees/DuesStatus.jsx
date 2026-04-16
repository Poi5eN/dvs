import React, { useState, useEffect } from "react";
import StudentFeeDetails from "./StudentFeeDetails"; // consider if you still need this
import Table from "../../Dynamic/Table";
import Button from "../../Dynamic/utils/Button";
import DuesPDF from "./DuesPDF";
import { AdminGetAllClasses, AllStudentsFeeStatus } from "../../Network/AdminApi";
import { toast } from "react-toastify";
import { useStateContext } from "../../contexts/ContextProvider";
import PdfGenerate from "./DuesFee/PdfGenerate";
import StaticReceipt from "./StaticReceipt";


function DuesStatus() {
  const {  setIsLoader} = useStateContext();
const [addDues,setAddDues]=useState(false)
  const [submittedData, setSubmittedData] = useState([]);
  const [modalData, setModalData] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState("All");
  const [getClass, setGetClass] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState("All");

  const handleOpenModal = (admissionNumber) => {  // Consider if you still need this
   setModalData(admissionNumber);
   setIsOpen(true);
  };

  const toggleModal = () => setIsOpen(!isOpen); // Consider if you still need this

  const handleClassChange = (event) => {
    setSelectedClass(event.target.value);
  };

  const handleStatusChange = (status) => {
    setSelectedStatus(status);
  };


  const studentsFeeStatus = async () => {
    setIsLoader(true)
    try {
      const response=await AllStudentsFeeStatus()
      if(response?.success){
        setIsLoader(false)
        setSubmittedData(response?.data);
      }
      else{
        setIsLoader(false)
        toast.error(response?.message)
      }
    } catch (error) {
      setIsLoader(false)
      console.log("error",error)
    }
  }

 
   const getAllClass = async () => {
      setIsLoader(true)
      try {
  
        const response = await AdminGetAllClasses()
        if (response?.success) {
          setIsLoader(false)
          let classes = response.classes;
          setGetClass(classes.sort((a, b) => a - b));
        }
      } catch (error) {
        console.log("error")
      }
    }
  
    useEffect(() => {
      getAllClass()
      studentsFeeStatus()
    }, [])

  const filteredData = submittedData.filter((item) => {
    if (selectedClass === "All") {
      if (selectedStatus === "All") {
        return true;
      } else {
        return item.feeStatus === selectedStatus;
      }
    } else {
      if (selectedStatus === "All") {
        return item.class === selectedClass;
      } else {
        return (
          item.class === selectedClass && item.feeStatus === selectedStatus
        );
      }
    }
  });


  const tHead = [
    { id: "admissionNo", label: "Admission No" },
    { id: "name", label: "Name" },
    { id: "fatherName", label: "Father Name" },
    { id: "class", label: "Class" },
    { id: "section", label: "Section" },
    { id: "contact", label: "Contact" },
    { id: "feeStatus", label: "feeStatus" },
    { id: "totalDues", label: "Total Dues" },
 
  ];
  const pdfcolumns = [
  
    { header: 'Admission No.', dataKey: 'admissionNumber' },
    { header: 'Student', dataKey: 'studentName' },
    { header: 'Father Name', dataKey: 'fatherName' },
    { header: 'Class', dataKey: 'class' },
    { header: 'Section', dataKey: 'section' },
    { header: 'Total Dues', dataKey: 'totalDues' },
    { header: 'Status', dataKey: 'feeStatus' },
  ];

  const overallTotalDuesSum = filteredData.reduce((sum, item) => {
    const duesValue = parseFloat(item?.totalDues);
    return sum + (isNaN(duesValue) ? 0 : duesValue);
  }, 0);
  const handleDownloadPdf = () => {


    PdfGenerate(filteredData,pdfcolumns,overallTotalDuesSum,'Dues-report.pdf'); // generatePdf ko call karein
    // generatePdf(tableData,'user-report.pdf'); // generatePdf ko call karein
  };
  const tBody = filteredData.map((val, ind) => ({
    admissionNo: val.admissionNumber,
    name: val.studentName,
    fatherName: val.fatherName,
    class: val.class,
    section: val.section,
    contact: val.contact,
    feeStatus: val.feeStatus,
    totalDues: addDues?<input className="border-none outline-none"/>: val.totalDues  ,
  
  }));


  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Modern Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-800 dark:to-pink-800 rounded-2xl p-6 mb-6 text-white shadow-xl">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">📋 Dues Status Management</h1>
            <p className="text-purple-100">Track and manage student fee dues across all classes</p>
          </div>
        </div>
      </div>

      {/* Enhanced Controls */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 mb-6 shadow-xl border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col lg:flex-row items-center gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Filter by Class</label>
            <select
              name="studentClass"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
              value={selectedClass}
              onChange={handleClassChange}
            >
              <option value="All">All Classes</option>
              {getClass?.map((cls, index) => (
                <option key={index} value={cls.className}>
                  {cls?.className}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              onClick={() => handleStatusChange("All")}
              name="All"
              color="gray"
            />
            <Button
              onClick={() => handleStatusChange("Unpaid")}
              name="Unpaid"
            />
            <Button
              onClick={() => handleStatusChange("Paid")}
              name="Paid"
              color="green"
            />
            <Button
              color="#69aad8"
              onClick={() => handleStatusChange("Partial")}
              name="Partial"
            />
            <Button
              color="teal"
              onClick={handleDownloadPdf}
              name="PDF DOWNLOAD"
            />
          </div>
      </div>

      <div className="flex gap-3">
        <Table tHead={tHead} tBody={tBody} />
      </div>
    </div>
    </div>
  );
}

export default DuesStatus;

