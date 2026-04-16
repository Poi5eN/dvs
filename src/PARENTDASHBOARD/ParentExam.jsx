import React, { useState, useEffect } from "react";
import { useStateContext } from "../contexts/ContextProvider";
import ParentExamView from "./Modern/ParentExamView";
import MobileExamInterface from "../components/Modern/MobileExamInterface";


const ParentExam = () => {
  const { screenSize } = useStateContext();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(screenSize <= 768);
  }, [screenSize]);

  // If mobile, use the mobile interface
  if (isMobile) {
    return <MobileExamInterface userRole="parent" />;
  }

  // For desktop, use the modern parent view
  return <ParentExamView />;
};

export default ParentExam;