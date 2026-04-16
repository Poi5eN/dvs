import React, { useState, useEffect } from "react";
import { useStateContext } from "../contexts/ContextProvider";
import welcome from "../../src/ShikshMitraWebsite/assets/welcome.jpg";
import admin from '../ShikshMitraWebsite/assets/admin.png'
const Welcome = ({teacherRoleData}) => {
  const { currentColor } = useStateContext();
  const [greeting, setGreeting] = useState("Hello");
  const [dateTime, setDateTime] = useState({
    date: "",
    time: "",
  });
  const fullName = sessionStorage.getItem("fullName");
  const user=JSON.parse(localStorage.getItem("user"))
  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      const hours = now.getHours();

      if (hours < 12) {
        setGreeting("Good Morning");
      } else if (hours < 18) {
        setGreeting("Good Afternoon");
      } else {
        setGreeting("Good Evening");
      }

      // Format the date and time
      const formattedDate = now.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      const formattedTime = now.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });

      setDateTime({ date: formattedDate, time: formattedTime });
    };

    // Initial update
    updateDateTime();

    // Update every second
    const interval = setInterval(updateDateTime, 1000);

    // Cleanup the interval on component unmount
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between text-white p-4 sm:p-5 rounded-lg shadow-lg gap-4 sm:gap-0 h-full`}
      style={{
        // background:currentColor
        background: `linear-gradient(to right, ${currentColor}, ${"#fafcfd"})`,
      }}
    >
      <div className="py-1 text-center sm:text-left flex-1">
        <p className="text-base sm:text-lg font-semibold">{greeting} 👋</p>
        <p className="text-xs sm:text-sm mt-1">{dateTime.date}</p>
        {teacherRoleData && (
          <p className="text-xs sm:text-sm mt-1">
            Class: {teacherRoleData.classTeacher}-{teacherRoleData.section}
          </p>
        )}
        <h1 className="text-lg sm:text-xl md:text-2xl font-bold mt-2">
          Welcome! {user?.fullName}
        </h1>
      </div>
      <div className="flex-shrink-0">
        <img
          src={admin}
          alt="Illustration"
          className="h-20 w-20 sm:h-24 sm:w-24 md:h-28 md:w-28 object-contain"
        />
      </div>
    </div>
  );
};

export default Welcome;
