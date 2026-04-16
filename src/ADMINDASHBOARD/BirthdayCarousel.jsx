import { useEffect, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import moment from "moment";
import confetti from "canvas-confetti";
import { motion } from "framer-motion";
// Import the audio file from the assets folder
import popSoundFile from "../assets/pop.wav";

const BirthdayCarousel = ({ allBday, today }) => {
  const confettiCanvasRef = useRef(null);
  const confettiInstanceRef = useRef(null);
  const intervalRef = useRef(null);
  const soundRef = useRef();

  useEffect(() => {
    if (confettiCanvasRef.current) {
      confettiInstanceRef.current = confetti.create(confettiCanvasRef.current, {
        resize: true,
        useWorker: true,
      });
    }

    if (allBday?.length) {
      startConfetti();
      playPopSound();
    }

    return () => {
      stopConfetti();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allBday]);

  const startConfetti = () => {
    stopConfetti(); // clear any existing interval
    intervalRef.current = setInterval(() => {
      confettiInstanceRef.current?.({
        particleCount: 5,
        angle: 60,
        spread: 45,
        origin: { x: 0.1, y: 0.6 },
      });
      confettiInstanceRef.current?.({
        particleCount: 5,
        angle: 120,
        spread: 45,
        origin: { x: 0.9, y: 0.6 },
      });
    }, 800);
  };

  const stopConfetti = () => {
    clearInterval(intervalRef.current);
  };

  const playPopSound = () => {
    if (!soundRef.current) {
      soundRef.current = new Audio(popSoundFile);
    }
    soundRef.current.volume = 0.4;
    soundRef.current.play().catch(() => {});
  };

  return (
    <div className="relative p-6 rounded-xl text-center bg-white dark:bg-gray-800 dark:text-white overflow-hidden shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-shadow duration-300 h-full">
      <h1 className="text-blue-600 dark:text-blue-400 font-bold mb-4 text-lg">
        TODAY'S BIRTHDAYS 🎈🎊
      </h1>

      {/* Confetti Canvas */}
      <canvas
        ref={confettiCanvasRef}
        className="absolute top-0 left-0 w-full h-full pointer-events-none z-10"
      />

      {/* Wrap the Swiper in a container with a higher z-index */}
      <div className="relative z-20">
        {allBday && allBday.length > 0 ? (
          <Swiper
            modules={[Pagination, Autoplay]}
            slidesPerView={1}
            pagination={{ clickable: true }}
            autoplay={{ delay: 5000 }}
            loop={true}
            // onSlideChange={() => playPopSound()}
          >
            {allBday?.map((item, index) => (
              <SwiperSlide key={index}>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 border border-gray-200 dark:border-gray-600 rounded-xl shadow-md bg-gradient-to-r from-pink-50 to-purple-50 dark:from-gray-700 dark:to-gray-600 max-w-full mx-auto relative hover:shadow-lg transition-shadow duration-300">
                  <div className="flex-1 text-left">
                    <span className="inline-block mb-2 px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-semibold rounded-full">
                      {item.role}
                    </span>
                    <h4 className="font-bold text-lg text-gray-900 dark:text-white">{item.studentName} 🎉</h4>
                    <p className="text-gray-600 dark:text-gray-300 font-medium text-sm">
                      Class: {item.class}-{item.section}
                    </p>
                    <p className="text-purple-600 dark:text-purple-400 font-bold text-sm">
                      {`${
                        Number(moment(today).format("YYYY")) -
                        Number(moment(item.dateOfBirth).format("YYYY"))
                      }th`}{" "}
                      Birthday 🎂 🎈
                    </p>
                  </div>
                  <img
                    className="w-20 h-20 rounded-full object-cover border-3 border-purple-400 dark:border-purple-500 shadow-lg"
                    src={
                      item?.studentImage?.url ||
                      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTUW0u5Eiiy3oM6wcpeEE6sXCzlh8G-tX1_Iw&s"
                    }
                    alt="User Avatar"
                  />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col items-center justify-center p-8 text-center"
          >
            <motion.div
              animate={{
                rotate: [0, 10, -10, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                repeatType: "reverse"
              }}
              className="text-6xl mb-4"
            >
              🎂
            </motion.div>
            <motion.h3
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="text-lg font-semibold text-gray-600 dark:text-gray-300 mb-2"
            >
              No Birthdays Today
            </motion.h3>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="text-sm text-gray-500 dark:text-gray-400"
            >
              Check back tomorrow for birthday celebrations! 🎉
            </motion.p>
            <motion.div
              animate={{
                y: [0, -10, 0],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="mt-4 text-2xl"
            >
              ✨
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default BirthdayCarousel;
