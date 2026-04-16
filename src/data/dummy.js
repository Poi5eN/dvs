import React from "react";
import { BsFillCreditCard2FrontFill, BsClipboardCheck, BsGraphUp, BsAward, BsStars, BsCalendar3, BsFileEarmarkText, BsGear, BsPeople, BsBuilding, BsBank, BsCart3, BsBox, BsCertificate, BsCardImage, BsPersonBadge, BsJournalText, BsCalculator, BsClipboard2Data, BsPieChart, BsBarChartLine, BsTrendingUp, BsGraphUpArrow, BsSpeedometer2, BsClipboardData, BsFileBarGraph } from "react-icons/bs";
import { FaIdCard, FaCertificate, FaWpforms, FaArrowDownUpAcrossLine, FaEdit, FaUserGraduate, FaFileInvoiceDollar, FaMoneyBillWave, FaCreditCard, FaReceipt, FaChartLine, FaChartBar, FaChartPie, FaUsers, FaUserTie, FaBuilding, FaWarehouse, FaBox, FaShoppingBag, FaFileContract, FaIdBadge, FaPrint, FaDesktop, FaMobile, FaTabletAlt, FaCog, FaTools, FaWrench, FaScrewdriver, FaHammer, FaPalette, FaBrush, FaPaintBrush, FaEyeDropper, FaFillDrip, FaHighlighter, FaMarker, FaPen, FaPencilAlt, FaFeatherAlt, FaQuill, FaFontAwesome, FaTextHeight, FaTextWidth, FaAlignLeft, FaAlignCenter, FaAlignRight, FaAlignJustify, FaBold, FaItalic, FaUnderline, FaStrikethrough, FaSubscript, FaSuperscript, FaQuoteLeft, FaQuoteRight, FaIndent, FaOutdent, FaListUl, FaListOl, FaList, FaThList, FaThLarge, FaTh, FaTable, FaColumns, FaBorderAll, FaBorderNone, FaBorderStyle, FaGripLines, FaGripLinesVertical, FaGripVertical, FaGripHorizontal, FaEllipsisH, FaEllipsisV, FaEllipsis, FaCircle, FaSquare, FaPlay, FaPause, FaStop, FaStepForward, FaStepBackward, FaFastForward, FaFastBackward, FaForward, FaBackward, FaEject, FaRandom, FaRetweet, FaRepeat, FaShuffle, FaVolumeUp, FaVolumeDown, FaVolumeMute, FaVolumeOff, FaMicrophone, FaMicrophoneSlash, FaHeadphones, FaMusic, FaCompactDisc, FaRecordVinyl, FaGuitar, FaPiano, FaDrum, FaTrumpet, FaSaxophone, FaViolin, FaFlute, FaHarp, FaBell, FaBellSlash, FaRing, FaAlarm, FaClock, FaStopwatch, FaHourglass, FaHourglassStart, FaHourglassHalf, FaHourglassEnd, FaCalendar, FaCalendarAlt, FaCalendarCheck, FaCalendarTimes, FaCalendarPlus, FaCalendarMinus, FaCalendarDay, FaCalendarWeek, FaUser, FaBookOpen, FaSignature } from "react-icons/fa6";
import { PiExamFill, PiStudentFill, PiPiggyBankFill, PiGraduationCapFill, PiChalkboardTeacherFill, PiBookOpenTextFill, PiClipboardTextFill, PiCalculatorFill, PiChartBarFill, PiChartLineUpFill, PiChartPieSliceFill, PiUsersThreeFill, PiUserFill, PiBuildingsFill, PiWarehouseFill, PiPackageFill, PiShoppingCartFill, PiFileTextFill, PiIdentificationBadgeFill, PiPrinterFill, PiDesktopFill, PiDeviceMobileFill, PiDeviceTabletFill, PiGearFill, PiWrenchFill, PiHammerFill, PiPaintBrushFill, PiPaletteFill, PiEyedropperFill, PiHighlighterFill, PiPenFill, PiPencilFill, PiFeatherFill, PiTextAaFill, PiTextAlignLeftFill, PiTextAlignCenterFill, PiTextAlignRightFill, PiTextBFill, PiTextItalicFill, PiTextUnderlineFill, PiTextStrikethroughFill, PiListFill, PiListBulletsFill, PiListNumbersFill, PiTableFill, PiColumnsFill, PiGridFourFill, PiGridNineFill, PiCircleFill, PiSquareFill, PiPlayFill, PiPauseFill, PiStopFill, PiSkipForwardFill, PiSkipBackFill, PiFastForwardFill, PiRewindFill, PiShuffleFill, PiRepeatFill, PiSpeakerHighFill, PiSpeakerLowFill, PiSpeakerNoneFill, PiSpeakerSlashFill, PiMicrophoneFill, PiMicrophoneSlashFill, PiHeadphonesFill, PiMusicNotesFill, PiVinylRecordFill, PiGuitarFill, PiPianoKeysFill, PiBellFill, PiBellSlashFill, PiAlarmFill, PiClockFill, PiStopwatchFill, PiHourglassFill, PiCalendarFill, PiCalendarCheckFill, PiCalendarXFill, PiCalendarPlusFill, PiCalendarMinusFill } from "react-icons/pi";
import { ImBookmarks, ImManWoman, ImBooks, ImLibrary, ImBook, ImBookmark, ImNewspaper, ImFileText, ImFileEmpty, ImFilePdf, ImFileWord, ImFileExcel, ImFilePowerpoint, ImFileZip, ImFolder, ImFolderOpen, ImFolderPlus, ImFolderMinus, ImFolderDownload, ImFolderUpload, ImDatabase, ImStorage, ImServer, ImCloud, ImCloudUpload, ImCloudDownload, ImCloudCheck, ImCloudCross, ImHome, ImOffice, ImLibrary2, ImBooks2, ImBook2, ImBookmark2, ImNewspaper2, ImFileText2, ImFileEmpty2, ImFilePdf2, ImFileWord2, ImFileExcel2, ImFilePowerpoint2, ImFileZip2, ImFolder2, ImFolderOpen2, ImFolderPlus2, ImFolderMinus2, ImFolderDownload2, ImFolderUpload2, ImDatabase2, ImStorage2, ImServer2, ImCloud2, ImCloudUpload2, ImCloudDownload2, ImCloudCheck2, ImCloudCross2, ImHome2, ImOffice2 } from "react-icons/im";
import { AiFillDashboard, AiOutlineUserAdd, AiOutlineTeam, AiOutlineBank, AiOutlineShop, AiOutlineShoppingCart, AiOutlineFileText, AiOutlineIdcard, AiOutlinePrinter, AiOutlineDesktop, AiOutlineMobile, AiOutlineTablet, AiOutlineSetting, AiOutlineTool, AiOutlineWrench, AiOutlineBuild, AiOutlineBgColors, AiOutlineFormatPainter, AiOutlineHighlight, AiOutlineEdit, AiOutlineForm, AiOutlineFontSize, AiOutlineAlignLeft, AiOutlineAlignCenter, AiOutlineAlignRight, AiOutlineBold, AiOutlineItalic, AiOutlineUnderline, AiOutlineStrikethrough, AiOutlineOrderedList, AiOutlineUnorderedList, AiOutlineTable, AiOutlineAppstore, AiOutlineAppstoreAdd, AiOutlineBlock, AiOutlinePlayCircle, AiOutlinePauseCircle, AiOutlineCaretRight, AiOutlineCaretLeft, AiOutlineStepForward, AiOutlineStepBackward, AiOutlineFastForward, AiOutlineFastBackward, AiOutlineSound, AiOutlineAudio, AiOutlineAudioMuted, AiOutlineCustomerService, AiOutlineNotification, AiOutlineBell, AiOutlineClockCircle, AiOutlineFieldTime, AiOutlineCalendar, AiOutlineSchedule } from "react-icons/ai";
import { BiSolidStoreAlt, BiSolidGraduation, BiSolidChalkboard, BiSolidBookReader, BiSolidClipboard, BiSolidCalculator, BiSolidBarChartAlt2, BiSolidPieChartAlt2, BiSolidGroup, BiSolidUser, BiSolidBuilding, BiSolidFactory, BiSolidPackage, BiSolidCart, BiSolidFileDoc, BiSolidBadgeCheck, BiSolidPrinter, BiSolidDesktop, BiSolidMobile, BiSolidTablet, BiSolidCog, BiSolidWrench, BiSolidPaintRoll, BiSolidColorFill, BiSolidPencil, BiSolidEdit, BiSolidNote, BiSolidFont, BiSolidAlignLeft, BiSolidAlignMiddle, BiSolidAlignRight, BiSolidBold, BiSolidItalic, BiSolidUnderline, BiSolidStrikethrough, BiSolidListUl, BiSolidListOl, BiSolidGrid, BiSolidGridAlt, BiSolidCircle, BiSolidSquare, BiSolidPlay, BiSolidPause, BiSolidStop, BiSolidSkipNext, BiSolidSkipPrevious, BiSolidFastForward, BiSolidRewind, BiSolidShuffle, BiSolidRepeat, BiSolidVolumeFull, BiSolidVolumeLow, BiSolidVolumeMute, BiSolidMicrophone, BiSolidMicrophoneOff, BiSolidHeadphone, BiSolidMusic, BiSolidDisc, BiSolidBell, BiSolidBellOff, BiSolidAlarmExclamation, BiSolidTime, BiSolidStopwatch, BiSolidHourglass, BiSolidCalendar, BiSolidCalendarCheck, BiSolidCalendarX, BiSolidCalendarPlus, BiSolidCalendarMinus } from "react-icons/bi";
import { MdAccountBalanceWallet, MdGroups3, MdWork, MdPrint, MdOutlineAppRegistration, MdDashboard, MdPersonAdd, MdGroup, MdAccountBalance, MdStore, MdShoppingCart, MdDescription, MdBadge, MdPrintDisabled, MdComputer, MdPhoneAndroid, MdTablet, MdSettings, MdBuild, MdConstruction, MdHandyman, MdColorize, MdFormatPaint, MdHighlight, MdEdit, MdNoteAdd, MdFontDownload, MdFormatAlignLeft, MdFormatAlignCenter, MdFormatAlignRight, MdFormatBold, MdFormatItalic, MdFormatUnderlined, MdFormatStrikethrough, MdFormatListBulleted, MdFormatListNumbered, MdTableChart, MdApps, MdGridOn, MdCrop, MdPlayArrow, MdPause, MdStop, MdSkipNext, MdSkipPrevious, MdFastForward, MdFastRewind, MdShuffle, MdRepeat, MdVolumeUp, MdVolumeDown, MdVolumeMute, MdVolumeOff, MdMic, MdMicOff, MdHeadset, MdMusicNote, MdAlbum, MdNotifications, MdNotificationsOff, MdAlarm, MdAccessTime, MdTimer, MdHourglassEmpty, MdEvent, MdEventAvailable, MdEventBusy, MdEventNote, MdDateRange, MdGrade, MdSchool, MdClass, MdMenuBook, MdAssignment, MdCalculate, MdBarChart, MdPieChart, MdTrendingUp, MdTrendingDown, MdShowChart, MdInsertChart, MdAssessment, MdAnalytics, MdPeople, MdPerson, MdBusiness, MdFactory, MdInventory, MdShoppingBag, MdArticle, MdContactPage, MdLocalPrintshop, MdDevices, MdSmartphone, MdTabletMac, MdTune, MdHandymanOutlined, MdColorLens, MdBrush, MdCreate, MdNoteAlt, MdTextFields, MdFormatAlignJustify, MdFormatClear, MdFormatQuote, MdFormatIndentIncrease, MdFormatIndentDecrease, MdFormatSize, MdFormatColorText, MdFormatColorFill, MdFormatColorReset, MdBorderAll, MdBorderBottom, MdBorderClear, MdBorderColor, MdBorderHorizontal, MdBorderInner, MdBorderLeft, MdBorderOuter, MdBorderRight, MdBorderStyle, MdBorderTop, MdBorderVertical, MdDragHandle, MdDragIndicator, MdMoreHoriz, MdMoreVert, MdUnfoldMore, MdUnfoldLess, MdExpandMore, MdExpandLess, MdChevronLeft, MdChevronRight, MdFirstPage, MdLastPage, MdNavigateBefore, MdNavigateNext, MdRefresh, MdSync, MdUpdate, MdCached, MdLoop, MdReplay, MdRotateLeft, MdRotateRight, MdFlip, MdTransform, MdCrop as MdCropIcon, MdCropFree, MdCropOriginal, MdCropSquare, MdCropPortrait, MdCropLandscape, MdCrop169, MdCrop32, MdCrop54, MdCrop75, MdAspectRatio, MdFitScreen, MdFullscreen, MdFullscreenExit, MdZoomIn, MdZoomOut, MdZoomOutMap, MdCenterFocusStrong, MdCenterFocusWeak, MdFilterCenterFocus, MdPanorama, MdPhotoSizeSelectActual, MdPhotoSizeSelectLarge, MdPhotoSizeSelectSmall, MdRotate90DegreesCcw, MdRotate90DegreesCw, MdStraighten, MdTexture, MdTonality, MdVignette, MdWbAuto, MdWbCloudy, MdWbIncandescent, MdWbIridescent, MdWbShade, MdWbSunny, MdGradient, MdLens, MdLooksOne, MdLooksTwo, MdLooks3, MdLooks4, MdLooks5, MdLooks6, MdExposure, MdExposureNeg1, MdExposureNeg2, MdExposurePlus1, MdExposurePlus2, MdExposureZero, MdFilter, MdFilter1, MdFilter2, MdFilter3, MdFilter4, MdFilter5, MdFilter6, MdFilter7, MdFilter8, MdFilter9, MdFilter9Plus, MdFilterBAndW, MdFilterCenterFocus as MdFilterCenterFocusIcon, MdFilterDrama, MdFilterFrames, MdFilterHdr, MdFilterNone, MdFilterTiltShift, MdFilterVintage, MdFlare, MdFlashAuto, MdFlashOff, MdFlashOn, MdHealingIcon, MdImage, MdImageAspectRatio, MdImageNotSupported, MdImageSearch, MdIso, MdLandscape, MdLeakAdd, MdLeakRemove, MdLinkedCamera, MdLooks, MdLoupe, MdMonochromePhotos, MdMovieCreation, MdMovieFilter, MdMusicVideo, MdNature, MdNaturePeople, MdNavigateBefore as MdNavigateBeforeIcon, MdNavigateNext as MdNavigateNextIcon, MdPalette, MdPanoramaFishEye, MdPanoramaHorizontal, MdPanoramaVertical, MdPanoramaWideAngle, MdPhoto, MdPhotoAlbum, MdPhotoCamera, MdPhotoCameraBack, MdPhotoCameraFront, MdPhotoFilter, MdPhotoLibrary, MdPictureAsPdf, MdPortrait, MdRemoveRedEye, MdRotateLeft as MdRotateLeftIcon, MdRotateRight as MdRotateRightIcon, MdSlideshow, MdStraighten as MdStraightenIcon, MdStyle, MdSwitchCamera, MdSwitchVideo, MdTagFaces, MdTexture as MdTextureIcon, MdTimelapse, MdTimer10, MdTimer3, MdTimerOff, MdTonality as MdTonalityIcon, MdTransform as MdTransformIcon, MdTune as MdTuneIcon, MdViewComfy, MdViewCompact, MdViewDay, MdViewHeadline, MdViewList, MdViewModule, MdViewQuilt, MdViewStream, MdViewWeek, MdVignette as MdVignetteIcon, MdWbAuto as MdWbAutoIcon, MdWbCloudy as MdWbCloudyIcon, MdWbIncandescent as MdWbIncandescentIcon, MdWbIridescent as MdWbIridescentIcon, MdWbShade as MdWbShadeIcon, MdWbSunny as MdWbSunnyIcon } from "react-icons/md";
import { IoPhoneLandscape, IoTabletPortrait, IoSchool, IoLibrary, IoBook, IoBookmark, IoNewspaper, IoDocument, IoDocumentText, IoFolder, IoFolderOpen, IoArchive, IoFileTray, IoFileTrayFull, IoFileTrayStacked, IoServer, IoCloud, IoCloudUpload, IoCloudDownload, IoCloudDone, IoCloudOffline, IoHome, IoStorefront, IoLibraryOutline, IoBusiness, IoWarehouse, IoCart, IoReceipt, IoBadge, IoPrint, IoDesktop, IoPhonePortrait, IoTabletLandscape, IoSettings, IoConstruct, IoHammer, IoColorPalette, IoBrush, IoCreate, IoDocumentAttach, IoText, IoAlignLeft, IoAlignCenter, IoAlignRight, IoAlignJustify, IoBold, IoItalic, IoUnderline, IoStrikethrough, IoList, IoListCircle, IoGrid, IoSquare, IoCircle, IoPlay, IoPause, IoStop, IoPlayForward, IoPlayBack, IoPlaySkipForward, IoPlaySkipBack, IoShuffle, IoRepeat, IoVolumeHigh, IoVolumeLow, IoVolumeMute, IoVolumeOff, IoMic, IoMicOff, IoHeadset, IoMusicalNotes, IoDisc, IoNotifications, IoNotificationsOff, IoAlarm, IoTime, IoStopwatch, IoHourglass, IoCalendar, IoCalendarClear, IoToday, IoCheckbox, IoCheckboxOutline, IoRadioButtonOn, IoRadioButtonOff, IoToggle, IoOptions, IoFilter, IoFunnel, IoSearch, IoSearchCircle, IoEye, IoEyeOff, IoHeart, IoHeartOutline, IoStar, IoStarOutline, IoThumbsUp, IoThumbsDown, IoShare, IoShareSocial, IoLink, IoAttach, IoDownload, IoCloudDownloadOutline, IoUpload, IoCloudUploadOutline, IoSave, IoSaveOutline, IoTrash, IoTrashBin, IoClose, IoCloseCircle, IoCheckmark, IoCheckmarkCircle, IoAdd, IoAddCircle, IoRemove, IoRemoveCircle, IoRefresh, IoReload, IoSync, IoArrowUp, IoArrowDown, IoArrowBack, IoArrowForward, IoChevronUp, IoChevronDown, IoChevronBack, IoChevronForward, IoCaretUp, IoCaretDown, IoCaretBack, IoCaretForward, IoTriangle, IoEllipsisHorizontal, IoEllipsisVertical, IoReorderThree, IoReorderFour, IoMenu, IoMenuOutline, IoApps, IoGrid as IoGridIcon, IoList as IoListIcon, IoSwap, IoMove, IoResize, IoCrop, IoExpand, IoContract, IoScan, IoQrCode, IoBarcode, IoFingerPrint, IoKey, IoLockClosed, IoLockOpen, IoShield, IoShieldCheckmark, IoEyedrop, IoColorFill, IoInvertMode, IoContrast, IoBrightness, IoSunny, IoMoon, IoPartlySunny, IoCloudy, IoRainy, IoSnow, IoThunderstorm, IoFlash, IoFlashOff, IoWater, IoLeaf, IoFlower, IoTree, IoEarth, IoGlobe, IoLocation, IoLocationOutline, IoNavigate, IoCompass, IoMap, IoFlag, IoFlagOutline, IoBookmarks, IoBookmarksOutline, IoJournal, IoLibrarySharp, IoSchoolSharp, IoBookSharp, IoBookmarkSharp, IoNewspaperSharp, IoDocumentSharp, IoDocumentTextSharp, IoFolderSharp, IoFolderOpenSharp, IoArchiveSharp, IoFileTraySharp, IoFileTrayFullSharp, IoFileTrayStackedSharp, IoServerSharp, IoCloudSharp, IoCloudUploadSharp, IoCloudDownloadSharp, IoCloudDoneSharp, IoCloudOfflineSharp, IoHomeSharp, IoStorefrontSharp, IoLibraryOutlineSharp, IoBusinessSharp, IoWarehouseSharp, IoCartSharp, IoReceiptSharp, IoBadgeSharp, IoPrintSharp, IoDesktopSharp, IoPhonePortraitSharp, IoTabletLandscapeSharp, IoSettingsSharp, IoConstructSharp, IoHammerSharp, IoColorPaletteSharp, IoBrushSharp, IoCreateSharp, IoDocumentAttachSharp, IoTextSharp, IoAlignLeftSharp, IoAlignCenterSharp, IoAlignRightSharp, IoAlignJustifySharp, IoBoldSharp, IoItalicSharp, IoUnderlineSharp, IoStrikethroughSharp, IoListSharp, IoListCircleSharp, IoGridSharp, IoSquareSharp, IoCircleSharp, IoPlaySharp, IoPauseSharp, IoStopSharp, IoPlayForwardSharp, IoPlayBackSharp, IoPlaySkipForwardSharp, IoPlaySkipBackSharp, IoShuffleSharp, IoRepeatSharp, IoVolumeHighSharp, IoVolumeLowSharp, IoVolumeMuteSharp, IoVolumeOffSharp, IoMicSharp, IoMicOffSharp, IoHeadsetSharp, IoMusicalNotesSharp, IoDiscSharp, IoNotificationsSharp, IoNotificationsOffSharp, IoAlarmSharp, IoTimeSharp, IoStopwatchSharp, IoHourglassSharp, IoCalendarSharp, IoCalendarClearSharp, IoTodaySharp, IoCheckboxSharp, IoCheckboxOutlineSharp, IoRadioButtonOnSharp, IoRadioButtonOffSharp, IoToggleSharp, IoOptionsSharp, IoFilterSharp, IoFunnelSharp, IoSearchSharp, IoSearchCircleSharp, IoEyeSharp, IoEyeOffSharp, IoHeartSharp, IoHeartOutlineSharp, IoStarSharp, IoStarOutlineSharp, IoThumbsUpSharp, IoThumbsDownSharp, IoShareSharp, IoShareSocialSharp, IoLinkSharp, IoAttachSharp, IoDownloadSharp, IoCloudDownloadOutlineSharp, IoUploadSharp, IoCloudUploadOutlineSharp, IoSaveSharp, IoSaveOutlineSharp, IoTrashSharp, IoTrashBinSharp, IoCloseSharp, IoCloseCircleSharp, IoCheckmarkSharp, IoCheckmarkCircleSharp, IoAddSharp, IoAddCircleSharp, IoRemoveSharp, IoRemoveCircleSharp, IoRefreshSharp, IoReloadSharp, IoSyncSharp, IoArrowUpSharp, IoArrowDownSharp, IoArrowBackSharp, IoArrowForwardSharp, IoChevronUpSharp, IoChevronDownSharp, IoChevronBackSharp, IoChevronForwardSharp, IoCaretUpSharp, IoCaretDownSharp, IoCaretBackSharp, IoCaretForwardSharp, IoTriangleSharp, IoEllipsisHorizontalSharp, IoEllipsisVerticalSharp, IoReorderThreeSharp, IoReorderFourSharp, IoMenuSharp, IoMenuOutlineSharp, IoAppsSharp, IoGridSharp as IoGridIconSharp, IoListSharp as IoListIconSharp, IoSwapSharp, IoMoveSharp, IoResizeSharp, IoCropSharp, IoExpandSharp, IoContractSharp, IoScanSharp, IoQrCodeSharp, IoBarcodeSharp, IoFingerPrintSharp, IoKeySharp, IoLockClosedSharp, IoLockOpenSharp, IoShieldSharp, IoShieldCheckmarkSharp, IoEyedropSharp, IoColorFillSharp, IoInvertModeSharp, IoContrastSharp, IoBrightnessSharp, IoSunnySharp, IoMoonSharp, IoPartlySunnySharp, IoCloudySharp, IoRainySharp, IoSnowSharp, IoThunderstormSharp, IoFlashSharp, IoFlashOffSharp, IoWaterSharp, IoLeafSharp, IoFlowerSharp, IoTreeSharp, IoEarthSharp, IoGlobeSharp, IoLocationSharp, IoLocationOutlineSharp, IoNavigateSharp, IoCompassSharp, IoMapSharp, IoFlagSharp, IoFlagOutlineSharp, IoBookmarksSharp, IoBookmarksOutlineSharp, IoJournalSharp } from "react-icons/io5";
import { GiTeacher, GiTakeMyMoney, GiBookshelf, GiGraduationCap, GiChalkboard, GiBookReader, GiClipboard, GiCalculator, GiBarChart, GiPieChart, GiTrendingUp, GiTrendingDown, GiLineGraph, GiAreaGraph, GiScatterPlot, GiHistogram, GiRadarPlot, GiCandlestickChart, GiGanttChart, GiFlowChart, GiOrgChart, GiTreeStructure, GiNetworkBars, GiSignalBars, GiWaveform, GiSineWave, GiSoundWaves, GiRadioWaves, GiWifi, GiWifiOff, GiSignal, GiSignalLost, GiAntenna, GiSatellite, GiRadar, GiSonar, GiGps, GiCompass, GiMap, GiGlobe, GiEarth, GiWorld, GiPlanet, GiSolarSystem, GiGalaxy, GiUniverse, GiStars, GiStar, GiStarFormation, GiStarGate, GiStarShuriken, GiStarSwirl, GiStarburst, GiStarfighter, GiStarship, GiSpaceship, GiRocket, GiSatelliteCommunication, GiSpaceShuttle, GiAstronautHelmet, GiAstronaut, GiAlienSkull, GiUfo, GiMeteor, GiComet, GiAsteroid, GiBlackHole, GiWormhole, GiPortal, GiTeleport, GiQuantumTunnelling, GiAtom, GiAtomicSlashes, GiNuclear, GiRadioactive, GiElectric, GiElectricalSocket, GiElectricalResistance, GiElectricalCrescent, GiLightningBolt, GiLightningStorm, GiLightningTrio, GiLightningHelix, GiLightningFrequency, GiLightningDissipation, GiLightningArc, GiLightningBranches, GiLightningTear, GiLightningSpear, GiLightningSaber, GiLightningShield, GiLightningMask, GiLightningDome, GiLightningTower, GiLightningTree, GiLightningStrike, GiLightningSlash, GiLightningRay, GiLightningBow, GiLightningArrow, GiLightningBolt as GiLightningBoltIcon, GiThunder, GiThunderstruck, GiThunderSkull, GiThunderBlade, GiThunderball, GiThunderStorm, GiStorm, GiStormCloud, GiTornado, GiHurricane, GiCyclone, GiWhirlwind, GiTwister, GiWindSlap, GiWindHole, GiWindsock, GiWindmill, GiWindTurbine, GiWind, GiGust, GiBreeze, GiZephyr, GiTyphoon, GiMonsoon, GiBlizzard, GiSnowflake1, GiSnowflake2, GiSnowman, GiIceberg, GiIceCube, GiIcicles, GiFrost, GiFreeze, GiCold, GiHot, GiHeat, GiFire, GiFlame, GiInferno, GiBonfire, GiCampfire, GiCandle, GiTorch, GiLantern, GiOilLamp, GiGasLamp, GiStreetLight, GiSpotlight, GiFlashlight, GiLightBulb, GiLed, GiNeon, GiLaser, GiLaserBlast, GiLaserBurst, GiLaserPrecision, GiLaserSight, GiLaserWarning, GiBeamSatellite, GiBeamWake, GiSunbeams, GiSunRadiations, GiSunrise, GiSunset, GiSun, GiMoon, GiCrescent, GiFullMoon, GiNewMoon, GiWaxingMoon, GiWaningMoon, GiLunarModule, GiMoonOrbit, GiMoonClaws, GiMoonBat, GiEclipse, GiSolarPower, GiSolarSystem as GiSolarSystemIcon, GiPlanetCore, GiRingedPlanet, GiGasGiant, GiRockyPlanet, GiDesertPlanet, GiIcePlanet, GiLavaPlanet, GiOceanPlanet, GiForestPlanet, GiCityPlanet, GiAlienPlanet, GiSpaceSuit, GiSpaceHelmet, GiOxygenTank, GiJetpack, GiAntigravity, GiGravityGun, GiGravityBall, GiGravityWave, GiBlackHole as GiBlackHoleIcon, GiWormhole as GiWormholeIcon, GiPortal as GiPortalIcon, GiTeleport as GiTeleportIcon, GiQuantumTunnelling as GiQuantumTunnellingIcon, GiAtom as GiAtomIcon, GiAtomicSlashes as GiAtomicSlashesIcon, GiNuclear as GiNuclearIcon, GiRadioactive as GiRadioactiveIcon, GiElectric as GiElectricIcon, GiElectricalSocket as GiElectricalSocketIcon, GiElectricalResistance as GiElectricalResistanceIcon, GiElectricalCrescent as GiElectricalCrescentIcon } from "react-icons/gi";
import { FiUsers, FiBookOpen, FiAward, FiTrendingUp, FiSettings, FiFileText, FiHome, FiUser, FiDollarSign, FiPackage, FiClipboard, FiGift, FiTarget, FiLayers, FiGrid, FiDatabase, FiTool, FiShield, FiUserCheck, FiCalendar, FiMail, FiPhone, FiMapPin, FiCamera, FiPrinter, FiDownload, FiUpload, FiRefreshCw, FiEye, FiEdit3, FiTrash2, FiPlus, FiMinus, FiCheck, FiX, FiArrowUp, FiArrowDown, FiArrowLeft, FiArrowRight, FiChevronUp, FiChevronDown, FiChevronLeft, FiChevronRight, FiMoreHorizontal, FiMoreVertical, FiSearch, FiFilter, FiSortAsc, FiSortDesc, FiZoomIn, FiZoomOut, FiMaximize, FiMinimize, FiRotateCcw, FiRotateCw, FiCopy, FiCut, FiSave, FiFolder, FiFile, FiImage, FiVideo, FiMusic, FiHeadphones, FiMic, FiVolume2, FiVolumeX, FiBell, FiBellOff, FiLock, FiUnlock, FiKey, FiLogIn, FiLogOut, FiUserPlus, FiUserMinus, FiUserX, FiHeart, FiThumbsUp, FiThumbsDown, FiMessageCircle, FiMessageSquare, FiSend, FiShare, FiShare2, FiExternalLink, FiLink, FiLink2, FiAnchor, FiGlobe, FiWifi, FiWifiOff, FiMonitor, FiSmartphone, FiTablet, FiWatch, FiTv, FiRadio, FiSpeaker, FiMicrophone, FiBluetooth, FiUsb, FiHardDrive, FiServer, FiCpu, FiMemoryStick, FiActivity, FiBarChart2, FiBarChart3, FiTrendingDown, FiPieChart, FiPercent, FiHash, FiAtSign, FiDivide, FiEqual, FiInfo, FiAlertCircle, FiAlertTriangle, FiCheckCircle, FiXCircle, FiHelpCircle, FiSlash, FiCrosshair, FiNavigation, FiCompass, FiMap, FiNavigation2, FiFlag, FiBookmark, FiTag, FiClock, FiStopwatch, FiTimer, FiSun, FiMoon, FiCloud, FiCloudRain, FiCloudSnow, FiCloudLightning, FiUmbrella, FiDroplet, FiWind, FiThermometer, FiSunrise, FiSunset, FiZap, FiBattery, FiBatteryCharging, FiPower, FiCoffee, FiFeather, FiAperture, FiDisc, FiSquare, FiCircle, FiTriangle, FiHexagon, FiOctagon, FiStar, FiCornerUpLeft, FiCornerUpRight, FiCornerDownLeft, FiCornerDownRight, FiMove, FiMousePointer, FiType, FiBold, FiItalic, FiUnderline, FiAlignLeft, FiAlignCenter, FiAlignRight, FiAlignJustify, FiList, FiColumns, FiSidebar, FiLayout, FiTerminal, FiCode, FiCodepen, FiGithub, FiGitlab, FiGitBranch, FiGitCommit, FiGitMerge, FiGitPullRequest, FiInbox, FiArchive, FiTrash, FiDelete, FiShoppingBag, FiShoppingCart, FiCreditCard, FiTruck, FiBox } from "react-icons/fi";
export const LinePrimaryXAxis = {
  valueType: "DateTime",
  labelFormat: "y",
  intervalType: "Years",
  edgeLabelPlacement: "Shift",
  majorGridLines: { width: 0 },
  background: "white",
};

export const LinePrimaryYAxis = {
  labelFormat: "{value}%",
  rangePadding: "None",
  minimum: 0,
  maximum: 100,
  interval: 20,
  lineStyle: { width: 0 },
  majorTickLines: { width: 0 },
  minorTickLines: { width: 0 },
};


export const links = [
  {
    id: "1",
    name: "Dashboard",
    icon: <MdDashboard />,
    route: "admin",
  },
  { name: 'Registration', link: 'registration' ,icon: <MdPersonAdd />},
  { name: 'Admission', link: 'admission' ,icon: <FaUserGraduate />},
  // { name: 'Student', link: 'allstudent' ,icon: <PiStudentFill />},
  // { name: 'Fees', link: 'fees' ,icon: <PiStudentFill />},
  // { name: 'Create fee', link: 'create-fees' ,icon: <PiStudentFill />},

  {
      name: 'Student',
      id :2,
      icon: <FaUserGraduate />,
      children: [
          { name: 'Active Student', link: 'allstudent',id :22 , icon: <PiStudentFill />,},
          { name: 'Deactive Student', link: 'deactive-student',id :22 , icon: <FiUserX />,},
          { name: 'Bulk Edit', link: 'bulkedit' ,id :23 , icon: <FiEdit3 />,},
          { name: 'Promotion', link: 'promotion' ,id :23 , icon: <FaArrowDownUpAcrossLine />,},

          // { name: 'Student History', link: 'StudentHistory' ,id :23 , icon: <GiTakeMyMoney />,},
          // { name: 'Late Fine', link: 'lateFine' ,id :23 , icon: <GiTakeMyMoney />,},
          // { name: 'Specific Fee', link: 'specificFee' ,id :23 , icon: <GiTakeMyMoney />,},

      ],
  },
  {
      name: 'Fees System',
      id :2,
      icon: <FaFileInvoiceDollar />,
      children: [
          { name: 'Create fee', link: 'create-fees',id :22 , icon: <FaMoneyBillWave />,},
          // { name: 'Sibling', link: 'create-siblingfees',id :22 , icon: <GiTakeMyMoney />,},
          { name: 'Fee history', link: 'feehistory' ,id :23 , icon: <FaReceipt />,},
          { name: 'Exemption', link: 'exemption' ,id :23 , icon: <FiGift />,},
          { name: 'Student History', link: 'StudentHistory' ,id :23 , icon: <BsClipboardData />,},
          // { name: 'Late Fine', link: 'lateFine' ,id :23 , icon: <GiTakeMyMoney />,},
          // { name: 'Specific Fee', link: 'specificFee' ,id :23 , icon: <GiTakeMyMoney />,},

      ],
  },
  {
      name: 'Set Fees',
      id :2,
      icon: <FaCreditCard />,
      children: [
          { name: 'Classwise', link: 'classwise',id :22 , icon: <MdClass />,},
          { name: 'Additional', link: 'additional' ,id :23 , icon: <FiPlus />,},
          { name: 'Bulk Set Fees', link: 'bulk-set-fees',id :22 , icon: <BsClipboard2Data />,},
          { name: 'Add Dues', link: 'add-dues' ,id :23 , icon: <FiDollarSign />,},
          { name: 'Late Fine', link: 'lateFine' ,id :23 , icon: <MdAccessTime />,},
          { name: 'Specific Fee', link: 'specificFee' ,id :23 , icon: <FiTarget />,},
          { name: 'Dues Status', link: 'dues-status' ,id :23 , icon: <BsGraphUp />,},
          { name: 'Allot Fee', link: 'allocate-additional' ,id :23 , icon: <FiUserCheck />,},

      ],
  },
  // { name: 'Dues Status', link: 'dues-status' ,icon: <PiStudentFill />},
  // { name: 'Fees Payment', link: 'checkfee' ,icon: <GiTakeMyMoney />},
  {
    name: 'Classes',
    icon: <MdClass />,
    link: 'classes',

},

  // Grading Section
  {
      name: 'Grading',
      id: 3,
      icon: <BsAward />,
      children: [
          { name: 'Marks Allocation', link: 'marks-allocation', id: 31, icon: <BsClipboardCheck />, },
          { name: 'Grade Settings', link: 'grade-settings', id: 32, icon: <FiSettings />, },
          { name: 'Scholastic Marks', link: 'scholastic-marks', id: 33, icon: <FaBookOpen />, },
          { name: 'Co-Scholastics', link: 'co-scholastics', id: 34, icon: <BsStars />, },
          // { name: 'Co-Scholastic Marks', link: 'co-scholastic-marks', id: 34, icon: <BsStars />, },
          { name: 'Grade Reports', link: 'grade-reports', id: 35, icon: <BsFileBarGraph />, },
          { name: 'Performance Analytics', link: 'performance-analytics', id: 36, icon: <BsGraphUpArrow />, },
      ],
  },

  // {
  //     name: 'Teachers',
  //     icon: <GiTeacher />,
  //     children: [
  //         { name: 'All Teachers', link: 'allteachers' , icon: <GiTeacher />,},
  //         { name: 'Payment', link: 'payment' ,icon: <GiTakeMyMoney />},

  //     ],
  // },

  {
      name: 'Employee',
      icon: <FaUsers />,
      children: [
        { name: 'Teachers', link: 'allteachers' , icon: <FaUserTie />,},
          { name: 'Staff', link: 'staff' , icon: <FaUserTie />,},
          // { name: 'Wages', link: 'wages',  icon: <GiTeacher />,},
      ],
  },

  {
      name: 'Parents',
      icon: <FaUsers />,
      children: [
          { name: 'All Parents', link: 'allparents', icon: <ImManWoman />, },
          // { name: 'Fees Status', link: 'feestatus', icon: <GiTakeMyMoney />, },
      ],
  },
//   {
//     name: 'Exam System',
//     icon: <MdGroups3 />,
//     link: 'exam-system',

// },

  {
      name: 'Account',
      icon: <MdAccountBalance />,
      children: [
        { name: 'Dashboard', link: 'account' , icon: <MdAccountBalanceWallet />,},
          { name: 'Staff Payment', link: 'staffpayment' , icon: <FaMoneyBillWave />,},
          // { name: 'Wages', link: 'wages',  icon: <GiTeacher />,},
      ],
  },
// {
//   name: 'Account',
//   icon: <MdAccountBalanceWallet />,
//   link: 'account',

// },
  // {
  //     name: 'Account',
  //     icon: <MdAccountBalanceWallet />,
  //     children: [
  //         { name: 'Income', link: 'income',   icon: <MdAccountBalanceWallet />, },
  //         { name: 'Expenditure', link: 'expenditure',   icon: <MdAccountBalanceWallet />, },
  //     ],
  // },
  {
      name: 'Inventory',
      icon: <FaWarehouse />,
      children: [
          // { name: 'Records', link: 'records' },
          { name: 'Stocks', link: 'stocks', icon: <FaBox /> },
          { name: 'Suppliers', link: 'suppliers', icon: <FaBuilding /> },
          { name: 'Sales', link: 'sales', icon: <FaReceipt /> },

      ],
  },
  {
      name: 'Certificate',
      icon: <FaCertificate />,
      children: [
          // { name: 'Records', link: 'records' },
          { name: 'Reimbursement', link: 'reimb-certificate-print', icon: <FaFileContract /> },
          // { name: 'Sales', link: 'sales' },

      ],
  },
  {
      name: 'Set Design',
      icon: <FaPalette />,
      children: [
          // { name: 'Records', link: 'records' },
          { name: 'Reimbursement', link: 'set-reimbursement', icon: <FaBrush /> },
          // { name: 'Sales', link: 'sales' },

      ],
  },
  // {
  //     name: 'Design',
  //     icon: <BiSolidStoreAlt />,
  //     children: [
  //         // { name: 'Records', link: 'records' },
  //         { name: 'TC', link: 'transfer-certificate' },
  //         { name: 'TC-Print', link: 'transfer-certificate-print' },
  //         // { name: 'Sales', link: 'sales' }, 
        
  //     ],
  // },
  // {
  //     name: 'Library',
  //     icon: <GiBookshelf />,
  //     children: [
  //         { name: 'Books', link: 'books',icon: <GiBookshelf />, },
  //         { name: 'Issued', link: 'issued',icon: <GiBookshelf />, },
  //     ],
  // },


  {
      name: 'Exam System',
      icon: <BsClipboardCheck />,

      children: [
          // { name: 'Marks', link: 'results' },
          { name: 'Create Exam', link: 'createexam', icon: <FiPlus /> },
          { name: 'Report Card', link: 'report', icon: <BsFileEarmarkText /> },
          { name: 'Edit Report ', link: 'editreport', icon: <FiEdit3 /> },
          { name: 'View Marks ', link: 'viewmarks', icon: <FiEye /> },
          { name: 'Admit Card', link: 'admitcard', icon: <FaIdBadge /> },

      ],
  },
  // {
  //     name: 'Curriculum',
  //     icon: <PiExamFill />,
  //     children: [
  //         { name: 'Exam', link: 'allexam' },
  //         { name: 'Syllabus', link: 'curriculum' },
  //     ],
  // },

 
  
//   {
//     name: 'Certificate',
//     icon: <FaCertificate />,
//     children: [
//         { name: 'Leaving Certificate', link: 'leavingcertificate' },
//         // { name: 'Syllabus', link: 'curriculum' },
//     ],
// },

{
  name: 'ID Card',
  icon: <FaIdBadge />,
  children: [
      // { name: 'Records', link: 'records' },
      // { name: 'New Portrait', link: 'idcardnew' },
      // { name: 'New LandScape ', link: 'idcardlandscape' },
      // { name: 'Back', link: 'idcardback' },
      { name: 'Portrait ', link: 'idcard-paortrait' ,icon: <IoTabletPortrait  />},
      { name: 'Landscape', link: 'idcard-landscape',icon: <IoPhoneLandscape /> },
      { name: 'Check Print', link: 'printed',icon: <FaPrint /> },
      { name: 'Set Design', link: 'testing',icon: <FaPalette  /> },

  ],
},
// { name: 'ID Card', link: 'idcard' ,icon: <FaIdCard />},
// { name: 'Udise', link: 'udise' ,icon: <FaIdCard />},
// { name: 'Admit Card', link: 'admitcards' ,icon: <BsFillCreditCard2FrontFill />},
// { name: 'All Form', link: 'allforms' ,icon: <FaWpforms />},
// {
//   name: 'Promotion',
//   icon: <FaArrowDownUpAcrossLine />, link: 'promotion'

// },
{
  name: 'UserDetails',
  icon: <FaUser />, link: 'userdetails'

},
{
  name: 'Signatures',
  icon: <FaSignature />, link: 'signatures'

},
// {
//   name: 'Testing',
//   icon: <FaArrowDownUpAcrossLine />, link: 'testing'

// },
// {
//   name: 'Admit Design',
//   icon: <FaArrowDownUpAcrossLine />, link: 'admitdesign'

// },
// {
//   name: 'Admit UI',
//   icon: <FaArrowDownUpAcrossLine />, link: 'newcard'

// },

];


export const Studentlinks = [
  {
    title: "Student Dashboard",
    links: [


      {
        id: "2",
        name: "results",
        icon: <GiTeacher />,
        route: "student/results",
      },
      {
        id: "3",

        name: "timeTable",
        icon: <PiStudentFill />,
        route: "student/timeTable",
      },
      {
        id: "4",

        name: "Assigments",
        icon: <ImManWoman />,
        route: "student/assigments",
      },
      {
        id: "5",

        name: "Study Material",
        icon: <PiPiggyBankFill />,
        route: "student/StudyMaterial",
      },
      {
        id: "6",

        name: "syllabus",
        icon: <BiSolidStoreAlt />,
        route: "student/syllabus",
      },
      {
        id: "7",

        name: "exams",
        icon: <BiSolidStoreAlt />,
        route: "student/exams",
      },
      {
        id: "8",

        name: "admit card",
        icon: <BiSolidStoreAlt />,
        route: "student/admitcard",
      },
      {
        id: "9",
        name: "Books",
        icon: <MdWork />,
        route: "student/issuedBooks",
      },
    ],
  },
];
export const Teacherslinks = [
  {
    title: "Teacher Dashboard",
    links: [
      {
        id: "1",
        name: "Dashboard",
        icon: <GiTakeMyMoney />,
        route: "teacher",
      },
      {
        id: "1",
        name: "MyStudents",
        icon: <GiTakeMyMoney />,
        route: "teacher/mystudents",
      },
      {
        id: "2",
        name: "Assignments",
        icon: <GiTeacher />,
        route: "teacher/assignments",
      },

      {
        id: "4",

        name: "Attendance",
        icon: <ImManWoman />,
        route: "teacher/attendance",
      },
      {
        id: "5",

        name: "lectures",
        icon: <PiPiggyBankFill />,
        route: "teacher/lectures",
      },
      {
        id: "6",

        name: "curriculum",
        icon: <BiSolidStoreAlt />,
        route: "teacher/curriculum",
      },
      {
        id: "7",

        name: "study Material",
        icon: <BiSolidStoreAlt />,
        route: "teacher/study",
      },
      {
        id: "8",

        name: "Exams",
        icon: <BiSolidStoreAlt />,
        route: "teacher/exams",
      },
      // {
      //   id: "8",

      //   name: "Admit Card",
      //   icon: <BiSolidStoreAlt />,
      //   route: "teacher/admitcard",
      // },
      {
        id: "8",

        name: "Allot Marks",
        icon: <BiSolidStoreAlt />,
        route: "teacher/allotmaks",
      },
      {
        id: "8",

        name: "Students Marks",
        icon: <BiSolidStoreAlt />,
        route: "teacher/studentsmaks",
      },
      {
        id: "8",

        name: "coScholasticMarks",
        icon: <BiSolidStoreAlt />,
        route: "teacher/coScholasticMarks",
      },
      // {
      //   id: "8",

      //   name: "Reports Card",
      //   icon: <BiSolidStoreAlt />,
      //   route: "teacher/reportscard",
      // },
      {
        id: "9",

        name: "About",
        icon: <BiSolidStoreAlt />,
        route: "teacher/AboutTeacher",
      },

    ],
  },
];
export const Parentslinks = [
  {
    title: "Parents Dashboard",
    links: [
      {
        id: "1",
        name: "mykids",
        icon: <GiTakeMyMoney />,
        route: "parent/mykids",
      },
   
      {
        id: "2",

        name: "results",
        icon: <PiStudentFill />,
        route: "parent/results",
      },
   
      {
        id: "3",

        name: "expenses",
        icon: <PiPiggyBankFill />,
        route: "parent/expenses",
      },
      {
        id: "4",

        name: "curriculum",
        icon: <BiSolidStoreAlt />,
        route: "parent/curriculum",
      },
      {
        id: "5",

        name: "exams",
        icon: <BiSolidStoreAlt />,
        route: "parent/exams",
      },
      {
        id: "6",

        name: "fees",
        icon: <BiSolidStoreAlt />,
        route: "parent/fees",
      },
      {
        id: "7",

        name: "queries",
        icon: <BiSolidStoreAlt />,
        route: "parent/queries",
      },
    ],
  },
];
export const Thirdpartylinks = [
  {
    title: "Thirdparty Dashboard",
    links: [
      {
        id: "1",
        name: "DashBoard",
        icon: <GiTakeMyMoney />,
        route: "thirdparty",
      },
      {
        id: "1",
        name: "Student",
        icon: <GiTakeMyMoney />,
        route: "thirdparty/all-student",
      },
      {
        id: "1",
        name: "Admission",
        icon: <GiTakeMyMoney />,
        route: "thirdparty/admision-form",
      },
      {
        id: "1",
        name: "Photo",
        icon: <GiTakeMyMoney />,
        route: "thirdparty/photo",
      },
      // {
      //   id: "1",
      //   name: "Card",
      //   icon: <GiTakeMyMoney />,
      //   route: "thirdparty/card",
      //   name: "Capture",
      //   icon: <GiTakeMyMoney />,
      //   route: "thirdparty/photo-form",
      // },
      {
        id: "1",
        name: "Details",
        icon: <GiTakeMyMoney />,
        route: "thirdparty/card",
      },
   
      
    ],
  },
];


export const themeColors = [
  {
    name: "",
    color: "#0fa3b1",
    // color: "#1A97F5",
  },
  {
    name: "",
    color: "#1c2541",
    // color: "#1A97F5",
  },
  {
    name: "",
    color: "#fb6f92",
    // color: "#1A97F5",
  },
  {
    name: "",
    color: "#2E765E",
    // color: "#1A97F5",
  },
  {
    name: "",
    color: "#6c42bf",
    // color: "#1A97F5",
  },
  {
    name: "blue-theme",
    color: "#01579b",
    // color: "#1A97F5",
  },
  {
    name: "green-theme",
    color: "#03C9D7",
  },
  {
    name: "purple-theme",
    color: "#7352FF",
  },
  {
    name: "red-theme",
    color: "#FF5C8E",
  },
  {
    name: "indigo-theme",
    color: "#1E4DB7",
  },
  {
    color: "#FB9678",
    name: "orange-theme",
  },
  {
    color: "#37474f",
    name: "gray-theme",
  },
 
];

// export const userProfileData = [
//   {
//     icon: <BsCurrencyDollar />,
//     title: "My Profile",
//     desc: "Account Settings",
//     iconColor: "#03C9D7",
//     iconBg: "#E5FAFB",
//   },
//   {
//     icon: <BsShield />,
//     title: "My Inbox",
//     desc: "Messages & Emails",
//     iconColor: "rgb(0, 194, 146)",
//     iconBg: "rgb(235, 250, 242)",
//   },
//   {
//     icon: <FiCreditCard />,
//     title: "My Tasks",
//     desc: "To-do and Daily Tasks",
//     iconColor: "rgb(255, 244, 229)",
//     iconBg: "rgb(254, 201, 15)",
//   },
// ];

// export const ordersGrid = [
//   {
//     headerText: "Image",
//     template: gridOrderImage,
//     textAlign: "Center",
//     width: "120",
//   },
//   {
//     field: "OrderItems",
//     headerText: "Item",
//     width: "150",
//     editType: "dropdownedit",
//     textAlign: "Center",
//   },
//   {
//     field: "CustomerName",
//     headerText: "Customer Name",
//     width: "150",
//     textAlign: "Center",
//   },
//   {
//     field: "TotalAmount",
//     headerText: "Total Amount",
//     format: "C2",
//     textAlign: "Center",
//     editType: "numericedit",
//     width: "150",
//   },
//   {
//     headerText: "Status",
//     template: gridOrderStatus,
//     field: "OrderItems",
//     textAlign: "Center",
//     width: "120",
//   },
//   {
//     field: "OrderID",
//     headerText: "Order ID",
//     width: "120",
//     textAlign: "Center",
//   },

//   {
//     field: "Location",
//     headerText: "Location",
//     width: "150",
//     textAlign: "Center",
//   },
// ];

// export const scheduleData = [
//   {
//     Id: 1,
//     Subject: "Explosion of Betelgeuse Star",
//     Location: "Space Center USA",
//     StartTime: "2021-01-10T04:00:00.000Z",
//     EndTime: "2021-01-10T05:30:00.000Z",
//     CategoryColor: "#1aaa55",
//   },
//   {
//     Id: 23,
//     Subject: "Sky Gazers",
//     Location: "Greenland",
//     StartTime: "2021-01-15T09:00:00.000Z",
//     EndTime: "2021-01-15T10:30:00.000Z",
//     CategoryColor: "#ea7a57",
//   },
//   {
//     Id: 24,
//     Subject: "Facts of Humming Birds",
//     Location: "California",
//     StartTime: "2021-01-16T07:00:00.000Z",
//     EndTime: "2021-01-16T09:00:00.000Z",
//     CategoryColor: "#7fa900",
//   },
// ];

export const lineChartData = [
  [
    { x: new Date(2005, 0, 1), y: 21 },
    { x: new Date(2006, 0, 1), y: 24 },
    { x: new Date(2007, 0, 1), y: 36 },
    { x: new Date(2008, 0, 1), y: 38 },
    { x: new Date(2009, 0, 1), y: 54 },
    { x: new Date(2010, 0, 1), y: 57 },
    { x: new Date(2011, 0, 1), y: 70 },
  ],
  [
    { x: new Date(2005, 0, 1), y: 28 },
    { x: new Date(2006, 0, 1), y: 44 },
    { x: new Date(2007, 0, 1), y: 48 },
    { x: new Date(2008, 0, 1), y: 50 },
    { x: new Date(2009, 0, 1), y: 66 },
    { x: new Date(2010, 0, 1), y: 78 },
    { x: new Date(2011, 0, 1), y: 84 },
  ],

  [
    { x: new Date(2005, 0, 1), y: 10 },
    { x: new Date(2006, 0, 1), y: 20 },
    { x: new Date(2007, 0, 1), y: 30 },
    { x: new Date(2008, 0, 1), y: 39 },
    { x: new Date(2009, 0, 1), y: 50 },
    { x: new Date(2010, 0, 1), y: 70 },
    { x: new Date(2011, 0, 1), y: 100 },
  ],
];
export const dropdownData = [
  {
    Id: "1",
    Time: "March 2021",
  },
  {
    Id: "2",
    Time: "April 2021",
  },
  {
    Id: "3",
    Time: "May 2021",
  },
];
// export const SparklineAreaData = [
//   { x: 1, yval: 2 },
//   { x: 2, yval: 6 },
//   { x: 3, yval: 8 },
//   { x: 4, yval: 5 },
//   { x: 5, yval: 10 },
// ];

export const lineCustomSeries = [
  {
    dataSource: lineChartData[0],
    xName: "x",
    yName: "y",
    name: "Germany",
    width: "2",
    marker: { visible: true, width: 10, height: 10 },
    type: "Line",
  },

  {
    dataSource: lineChartData[1],
    xName: "x",
    yName: "y",
    name: "England",
    width: "2",
    marker: { visible: true, width: 10, height: 10 },
    type: "Line",
  },

  {
    dataSource: lineChartData[2],
    xName: "x",
    yName: "y",
    name: "India",
    width: "2",
    marker: { visible: true, width: 10, height: 10 },
    type: "Line",
  },
];
