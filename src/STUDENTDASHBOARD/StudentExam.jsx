import React, { useState, useEffect } from "react";
import axios from "axios";
import { useStateContext } from "../contexts/ContextProvider";
import { API_CONFIG } from '../config/apiConfig';
import StudentExamDashboard from "./Modern/StudentExamDashboard";
import MobileExamInterface from "../components/Modern/MobileExamInterface";


const StudentExams = () => {
  const { currentColor, screenSize } = useStateContext();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(screenSize <= 768);
  }, [screenSize]);

  // If mobile, use the mobile interface
  if (isMobile) {
    return <MobileExamInterface userRole="student" />;
  }

  // For desktop, use the modern dashboard
  return <StudentExamDashboard />;
};

export default StudentExams;
