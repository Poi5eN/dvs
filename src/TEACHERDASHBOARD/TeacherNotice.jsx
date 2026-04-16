import React, { useState, useEffect } from "react";
import Modal from "react-modal";
import axios from "axios";
import { useStateContext } from "../contexts/ContextProvider";
import { CiEdit } from "react-icons/ci";
import { TiDelete } from "react-icons/ti";
import { GrFormView } from "react-icons/gr";
import Button from "../Dynamic/utils/Button";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import Lottie from "react-lottie";
import animationData from "../assets/Notice.json";

import "swiper/css";
import "swiper/css/pagination";
import "@tailwindcss/line-clamp"; // make sure this plugin is installed & enabled

// Custom styles for three-layer effect
const customStyles = `
  .three-layer-swiper .swiper-slide {
    transition: all 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  }

  .three-layer-swiper .swiper-slide-active {
    transform: scale(1) translateZ(0) !important;
  }

  .three-layer-swiper .swiper-slide-prev,
  .three-layer-swiper .swiper-slide-next {
    transform: scale(0.9) translateZ(-50px) !important;
  }

  .three-layer-swiper .swiper-slide:not(.swiper-slide-active):not(.swiper-slide-prev):not(.swiper-slide-next) {
    transform: scale(0.85) translateZ(-100px) !important;
  }

  .perspective-1000 {
    perspective: 1000px;
  }

  .swiper-pagination-bullet {
    background: rgba(59, 130, 246, 0.5) !important; /* Tailwind blue-500 at 50% opacity */
    opacity: 0.7 !important;
    width: 8px !important;
    height: 8px !important;
    border-radius: 50% !important;
    transition: all 0.3s ease !important;
  }

  .swiper-pagination-bullet-active {
    background: rgb(37, 99, 235) !important; /* Tailwind blue-600 */
    opacity: 1 !important;
    transform: scale(1.25) !important;
  }

  .swiper-pagination-bullet-active-next,
  .swiper-pagination-bullet-active-prev {
    background: rgba(59, 130, 246, 0.7) !important; /* Slightly different for next/prev */
    opacity: 0.85 !important;
    transform: scale(1.1) !important;
  }
`;

Modal.setAppElement("#root");

const API_BASE_URL =
  "https://api.digitalvidyasaarthi.in/api/v1/adminRoute/notice";
const API_EDIT = "https://api.digitalvidyasaarthi.in/api/v1/adminRoute/notice/";
const API_DELETE =
  "https://api.digitalvidyasaarthi.in/api/v1/adminRoute/notice";
const API_GET_DATA =
  "https://api.digitalvidyasaarthi.in/api/v1/adminRoute/notice";

const TeacherNotice = () => {
  const [loading, setLoading] = useState(false);
  const authToken = localStorage.getItem("token");
  const { currentColor } = useStateContext();

  const [notice, setNotices] = useState([]);
  const [newNotice, setNewNotice] = useState({
    title: "",
    content: "",
    image: null,
  });
  const [editingNotice, setEditingNotice] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [shouldFetchData, setShouldFetchData] = useState(false);

  const handleEditNotice = (index) => {
    setEditingNotice(index);
    setIsModalOpen(true);
    const item = notice[index];
    setNewNotice({
      title: item?.title || "",
      content: item?.content || "",
      image: item?.image || null,
    });
  };

  const handleViewNotice = (index) => {
    const item = notice[index];
    setNewNotice({
      title: item?.title || "",
      content: item?.content || "",
      image: item?.image || null,
    });
    setViewModalOpen(true);
  };

  const handleNoticeSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData();
    formData.append("title", newNotice.title);
    formData.append("content", newNotice.content);
    if (newNotice.image) {
      formData.append("image", newNotice.image);
    }

    const request =
      editingNotice !== null
        ? axios.put(API_EDIT + notice[editingNotice].noticeId, formData, {
            withCredentials: true,
            headers: {
              Authorization: `Bearer ${authToken}`,
              "Content-Type": "multipart/form-data",
            },
          })
        : axios.post(API_BASE_URL, formData, {
            withCredentials: true,
            headers: {
              Authorization: `Bearer ${authToken}`,
              "Content-Type": "multipart/form-data",
            },
          });

    request
      .then(() => {
        setShouldFetchData((prev) => !prev);
        setIsModalOpen(false);
        setNewNotice({ title: "", content: "", image: null });
      })
      .catch((error) => {
        console.error("Error saving notice:", error);
      })
      .finally(() => setLoading(false));
  };

  const handleDeleteNotice = (index) => {
    const noticeId = notice[index].noticeId;
    axios
      .delete(`${API_DELETE}/${noticeId}`, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${authToken}` },
      })
      .then(() => {
        setNotices((prev) => prev.filter((_, i) => i !== index));
      })
      .catch((error) => {
        console.error("Error deleting notice:", error);
      });
  };

  useEffect(() => {
    axios
      .get(API_GET_DATA, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${authToken}` },
      })
      .then((res) => {
        setNotices(res.data?.notices || []);
      })
      .catch((error) => {
        console.error("Error fetching notices:", error);
      });
  }, [shouldFetchData, authToken]);

  return (
    <>
      {/* Inject custom styles */}
      <style>{customStyles}</style>

      <div
        className="relative w-full h-full flex flex-col rounded-xl dark:text-white dark:bg-secondary-dark-bg px-4 py-4 overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-800 dark:to-gray-900 border border-gray-200 dark:border-gray-700 shadow-lg"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23e0e7ff' fill-opacity='0.3'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: "30px 30px",
        }}
      >
        <div className="mb-4 flex justify-between items-center z-10 relative">
          <Button
            name="Create"
            onClick={() => {
              setIsModalOpen(true);
              setEditingNotice(null);
            }}
          />
          <span className="text-xl font-bold text-[#33ace0] drop-shadow-sm">
            NOTICE
          </span>
        </div>

        {/* View Modal */}
        <Modal
          isOpen={viewModalOpen}
          onRequestClose={() => setViewModalOpen(false)}
          className="w-[95%] sm:w-[600px] md:w-[700px] max-h-[85vh] overflow-y-auto dark:text-white bg-gray-100 dark:bg-secondary-dark-bg p-6 rounded-xl shadow-2xl fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-[9999]"
          overlayClassName="fixed inset-0 bg-black bg-opacity-40 z-[9998]"
        >
          <h2
            className="text-xl font-semibold mb-4"
            style={{ color: currentColor }}
          >
            Full Notice
          </h2>
          <div className="space-y-4">
            <h3 className="font-bold text-lg">{newNotice.title}</h3>
            <p className="whitespace-pre-wrap text-sm">{newNotice.content}</p>
            {newNotice.image && (
              <div className="mt-2">
                <img
                  src={
                    typeof newNotice.image === "string"
                      ? newNotice.image
                      : URL.createObjectURL(newNotice.image)
                  }
                  alt="notice"
                  className="w-full h-auto rounded"
                />
              </div>
            )}
          </div>
        </Modal>

        {/* Create/Edit Modal */}
        <Modal
          isOpen={isModalOpen}
          onRequestClose={() => {
            setIsModalOpen(false);
            setEditingNotice(null);
          }}
          className="w-[95%] sm:w-[600px] md:w-[700px] max-h-[85vh] overflow-y-auto dark:text-white bg-gray-100 dark:bg-secondary-dark-bg p-6 rounded-xl shadow-2xl fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-[9999]"
          overlayClassName="fixed inset-0 bg-black bg-opacity-40 z-[9998]"
        >
          <h2
            className="text-xl font-semibold mb-4"
            style={{ color: currentColor }}
          >
            {editingNotice !== null ? "Edit Notice" : "Create Notice"}
          </h2>
          <form className="space-y-4" onSubmit={handleNoticeSubmit}>
            <input
              type="text"
              placeholder="Title"
              className="w-full p-2 border border-gray-300 rounded dark:text-white dark:bg-secondary-dark-bg"
              value={newNotice.title}
              onChange={(e) =>
                setNewNotice({ ...newNotice, title: e.target.value })
              }
            />
            <textarea
              placeholder="Content"
              className="w-full p-2 border border-gray-300 rounded dark:text-white dark:bg-secondary-dark-bg"
              value={newNotice.content}
              onChange={(e) =>
                setNewNotice({ ...newNotice, content: e.target.value })
              }
            />
            <input
              type="file"
              onChange={(e) =>
                setNewNotice({ ...newNotice, image: e.target.files[0] })
              }
              className="dark:text-white"
            />
            <div className="mt-4 flex flex-col md:flex-row justify-center gap-2">
              <Button
                loading={loading}
                name={editingNotice !== null ? "Save" : "Add"}
                onClick={handleNoticeSubmit}
                width="full"
              />
              <Button
                name="Cancel"
                onClick={() => setIsModalOpen(false)}
                width="full"
              />
            </div>
          </form>
        </Modal>

        {/* Enhanced Responsive Card Slider Section */}
        <div className="flex-grow w-full h-full relative z-10 min-h-[320px] sm:min-h-[280px] perspective-1000 overflow-hidden">
          <Swiper
            modules={[Pagination, Autoplay]}
            slidesPerView={1}
            spaceBetween={20}
            centeredSlides={true}
            pagination={{
              clickable: true,
              dynamicBullets: true,
              bulletClass: "swiper-pagination-bullet",
              bulletActiveClass: "swiper-pagination-bullet-active",
            }}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            loop={notice.length > 1}
            className="w-full h-full rounded-lg three-layer-swiper"
            breakpoints={{
              320: {
                slidesPerView: 1,
                spaceBetween: 10,
                centeredSlides: true,
              },
              480: {
                slidesPerView: 1,
                spaceBetween: 15,
                centeredSlides: true,
              },
              640: {
                slidesPerView: 1,
                spaceBetween: 20,
                centeredSlides: true,
              },
              768: {
                slidesPerView: 1,
                spaceBetween: 25,
                centeredSlides: true,
              },
              1024: {
                slidesPerView: 1.2,
                spaceBetween: 30,
                centeredSlides: true,
              },
              1280: {
                slidesPerView: 1.4,
                spaceBetween: 40,
                centeredSlides: true,
              },
            }}
          >
            {notice.map((noticeItem, index) => (
              <SwiperSlide
                key={index}
                className="flex items-center justify-center p-4"
              >
                {({ isActive, isPrev, isNext }) => (
                  <div
                    className={`
                    relative w-full max-w-[280px] sm:max-w-[320px] md:max-w-sm mx-auto transition-all duration-700 ease-out transform-gpu
                    ${
                      isActive
                        ? "scale-100 z-30 opacity-100 translate-y-0 shadow-2xl"
                        : isPrev || isNext
                        ? "scale-90 z-20 opacity-70 translate-y-2 sm:translate-y-4 shadow-lg"
                        : "scale-85 z-10 opacity-50 translate-y-4 sm:translate-y-8 shadow-md"
                    }
                  `}
                    style={{
                      transformStyle: "preserve-3d",
                    }}
                  >
                    {/* Background layers for depth effect */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-gray-700 dark:to-gray-600 rounded-xl transform translate-x-2 translate-y-2 opacity-30"></div>
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-600 dark:to-gray-500 rounded-xl transform translate-x-1 translate-y-1 opacity-50"></div>

                    {/* Enhanced Main card with better mobile responsiveness */}
                    <div className="relative bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm p-3 sm:p-4 md:p-6 rounded-xl border border-gray-200 dark:border-gray-600 shadow-xl hover:shadow-2xl transition-all duration-300 min-h-[200px] sm:min-h-[220px]">
                      {/* Enhanced Action buttons - Always visible and properly positioned */}
                      <div className="absolute top-2 right-2 z-40 transition-all duration-300">
                        {/* Responsive button layout */}
                        <div className="flex flex-row sm:flex-col gap-1 sm:gap-2 bg-white/10 dark:bg-gray-900/20 backdrop-blur-sm rounded-lg p-1">
                          <button
                            className="p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 hover:scale-110 flex items-center justify-center min-w-[32px] min-h-[32px]"
                            onClick={() => handleViewNotice(index)}
                            title="View Notice"
                          >
                            <GrFormView className="w-4 h-4" />
                          </button>
                          <button
                            className="p-2 bg-green-500 hover:bg-green-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 hover:scale-110 flex items-center justify-center min-w-[32px] min-h-[32px]"
                            onClick={() => handleEditNotice(index)}
                            title="Edit Notice"
                          >
                            <CiEdit className="w-4 h-4" />
                          </button>
                          <button
                            className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 hover:scale-110 flex items-center justify-center min-w-[32px] min-h-[32px]"
                            onClick={() => handleDeleteNotice(index)}
                            title="Delete Notice"
                          >
                            <TiDelete className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Enhanced Notice content with better spacing */}
                      <div className="space-y-2 sm:space-y-3 pr-16 sm:pr-20">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex-shrink-0"></div>
                          <p
                            className="uppercase font-bold text-xs tracking-wider truncate"
                            style={{ color: currentColor }}
                          >
                            {noticeItem.role}
                          </p>
                        </div>

                        <h3 className="text-base sm:text-lg font-bold text-gray-800 dark:text-white leading-tight line-clamp-2 break-words">
                          {noticeItem.title}
                        </h3>

                        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed line-clamp-3 break-words">
                          {noticeItem.content}
                        </p>

                        {/* Notice date if available */}
                        {noticeItem.createdAt && (
                          <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-2">
                            <div className="w-1 h-1 rounded-full bg-gray-400 flex-shrink-0"></div>
                            <span className="truncate">
                              {new Date(
                                noticeItem.createdAt
                              ).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* Speaker Animation (hidden on mobile) */}
        <div className="absolute bottom-8 left-8 z-[999] hidden md:block">
          <Lottie
            options={{ animationData, loop: true, autoplay: true }}
            height={100}
            width={100}
          />
        </div>
      </div>
    </>
  );
};

export default TeacherNotice;
