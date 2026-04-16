import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaHeart, FaGraduationCap, FaUsers, FaChartLine, FaChevronUp, FaChevronDown, FaCog, FaRocket, FaMagic, FaStar, FaPlay, FaPause, FaSmile, FaGamepad, FaTimes, FaTrophy } from 'react-icons/fa';
import { MdSchool, MdSecurity, MdSupport } from 'react-icons/md';
import { BsLightningCharge, BsGraphUp } from 'react-icons/bs';
import { BiSupport } from 'react-icons/bi';
import { AiFillDatabase, AiOutlineSecurityScan } from 'react-icons/ai';
import logo from '../../src/ShikshMitraWebsite/DIGITALV-removebg-preview.png';
import { useStateContext } from '../contexts/ContextProvider';

const Footer = () => {
  const { currentColor, currentMode } = useStateContext();
  const currentYear = new Date().getFullYear();
  const [isExpanded, setIsExpanded] = useState(false);
  const [showGame, setShowGame] = useState(false);
  const [selectedGame, setSelectedGame] = useState(null);
  const [gameCards, setGameCards] = useState([]);
  const [flippedCards, setFlippedCards] = useState([]);
  const [matchedCards, setMatchedCards] = useState([]);
  const [moves, setMoves] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('footerGameHighScore') || '0');
  });

  // Legacy shooter game states
  const [shooterTargets, setShooterTargets] = useState([]);
  const [shooterScore, setShooterScore] = useState(0);
  const [shooterLives, setShooterLives] = useState(3);
  const [shooterHighScore, setShooterHighScore] = useState(() => {
    return parseInt(localStorage.getItem('footerShooterHighScore') || '0');
  });

  // Space Invaders game states
  const [playerX, setPlayerX] = useState(50);
  const [invaders, setInvaders] = useState([]);
  const [bullets, setBullets] = useState([]);
  const [invaderBullets, setInvaderBullets] = useState([]);
  const [gameRunning, setGameRunning] = useState(false);
  const [invaderScore, setInvaderScore] = useState(0);
  const [invaderHighScore, setInvaderHighScore] = useState(() => {
    return parseInt(localStorage.getItem('footerInvaderHighScore') || '0');
  });
  const [gameStartTime, setGameStartTime] = useState(null);
  const [gameSpeed, setGameSpeed] = useState(1);

  // Chrome Dino game states
  const [dinoY, setDinoY] = useState(0);
  const [dinoJumping, setDinoJumping] = useState(false);
  const [obstacles, setObstacles] = useState([]);
  const [groundX, setGroundX] = useState(0);
  const [dinoScore, setDinoScore] = useState(0);
  const [dinoHighScore, setDinoHighScore] = useState(() => {
    return parseInt(localStorage.getItem('footerDinoHighScore') || '0');
  });
  const [dinoGameOver, setDinoGameOver] = useState(false);
  const [dinoGameRunning, setDinoGameRunning] = useState(false);

  // Game interval refs
  const spaceInvadersIntervalRef = useRef(null);
  const speedIncreaseIntervalRef = useRef(null);
  const dinoGameIntervalRef = useRef(null);
  const dinoScoreIntervalRef = useRef(null);
  const dinoObstacleGeneratorRef = useRef(null);

  // Initialize Space Invaders game
  const initializeSpaceInvaders = () => {
    const initialInvaders = [];
    // Create invaders in rows and columns
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 8; col++) {
        initialInvaders.push({
          id: `invader-${row}-${col}`,
          x: 10 + col * 10, // Position spread out, starting at 10%
          y: 10 + row * 15, // Rows spaced 15% apart vertically
          direction: 'right'
        });
      }
    }
    setInvaders(initialInvaders);
    setBullets([]);
    setInvaderBullets([]);
    setInvaderScore(0);
    setGameSpeed(1);
    setPlayerX(50);
  };

  // Initialize Chrome Dino game
  const initializeDinoGame = () => {
    setObstacles([]);
    setDinoScore(0);
    setDinoGameOver(false);
    setDinoGameRunning(true);

    // Add first obstacle
    setObstacles([{
      id: Date.now(),
      x: 100,
      type: Math.random() > 0.5 ? 'cactus' : 'bone'
    }]);

    // Clear any existing intervals
    if (dinoGameIntervalRef.current) clearInterval(dinoGameIntervalRef.current);
    if (dinoScoreIntervalRef.current) clearInterval(dinoScoreIntervalRef.current);
    if (dinoObstacleGeneratorRef.current) clearInterval(dinoObstacleGeneratorRef.current);

    // Start score increment
    dinoScoreIntervalRef.current = setInterval(() => {
      setDinoScore(prev => prev + 1);
    }, 100);

    // Generate new obstacles
    dinoObstacleGeneratorRef.current = setInterval(() => {
      setObstacles(prev => [...prev, {
        id: Date.now(),
        x: 100,
        type: Math.random() > 0.5 ? 'cactus' : 'bone'
      }]);
    }, 2000);
  };

  // Reset Dino game
  const resetDinoGame = () => {
    if (dinoGameIntervalRef.current) clearInterval(dinoGameIntervalRef.current);
    if (dinoScoreIntervalRef.current) clearInterval(dinoScoreIntervalRef.current);
    if (dinoObstacleGeneratorRef.current) clearInterval(dinoObstacleGeneratorRef.current);

    const finalScore = dinoScore;
    if (finalScore > dinoHighScore) {
      setDinoHighScore(finalScore);
      localStorage.setItem('footerDinoHighScore', finalScore.toString());
    }

    setDinoGameRunning(false);
    setDinoScore(finalScore); // Keep the final score displayed
  };

  // Memory game logic
  const cardIcons = ['🎓', '📚', '✏️', '🎯', '🏆', '🎮', '💡', '🔐'];

  const initializeGame = () => {
    const selectedIcons = cardIcons.slice(0, 8);
    const cards = [...selectedIcons, ...selectedIcons]
      .sort(() => Math.random() - 0.5)
      .map((icon, index) => ({ id: index, icon, flipped: false, matched: false }));
    setGameCards(cards);
    setFlippedCards([]);
    setMatchedCards([]);
    setMoves(0);
  };

  useEffect(() => {
    if (showGame && gameCards.length === 0) {
      initializeGame();
    }
  }, [showGame, gameCards.length]);

  const handleCardClick = (cardId) => {
    if (flippedCards.length >= 2 || flippedCards.includes(cardId) || matchedCards.includes(cardId)) return;

    const newFlippedCards = [...flippedCards, cardId];
    setFlippedCards(newFlippedCards);

    if (newFlippedCards.length === 2) {
      setMoves(prev => prev + 1);

      const [firstCardId, secondCardId] = newFlippedCards;
      const firstCard = gameCards.find(card => card.id === firstCardId);
      const secondCard = gameCards.find(card => card.id === secondCardId);

      if (firstCard.icon === secondCard.icon) {
        setMatchedCards(prev => [...prev, firstCardId, secondCardId]);
        setFlippedCards([]);

        // Check if game is complete
        const totalMatched = [...matchedCards, firstCardId, secondCardId];
        if (totalMatched.length === gameCards.length) {
          const finalScore = Math.max(0, 100 - moves * 5);
          if (finalScore > highScore) {
            setHighScore(finalScore);
            localStorage.setItem('footerGameHighScore', finalScore.toString());
          }
        }
      } else {
        setTimeout(() => setFlippedCards([]), 1000);
      }
    }
  };

  const closeGame = () => {
    setShowGame(false);
    setSelectedGame(null);
    setGameCards([]);
    setFlippedCards([]);
    setMatchedCards([]);
    setMoves(0);
    setShooterTargets([]);
    setShooterScore(0);
    setShooterLives(3);
  };

  const initializeMemoryGame = () => {
    initializeGame();
  };

  const initializeShooterGame = () => {
    // Initialize shooter game with targets
    const initialTargets = Array.from({ length: 3 }, (_, index) => ({
      id: index,
      x: Math.random() * 70 + 15, // Random position between 15-85%
      y: Math.random() * 60 + 20, // Random position between 20-80%
      active: true,
      points: Math.floor(Math.random() * 20) + 10 // 10-30 points
    }));
    setShooterTargets(initialTargets);
    setShooterScore(0);
    setShooterLives(3);
  };

  const handleTargetClick = (targetId) => {
    const target = shooterTargets.find(t => t.id === targetId);
    if (target && target.active) {
      const newScore = shooterScore + target.points;
      setShooterScore(newScore);

      // Update high score
      if (newScore > shooterHighScore) {
        setShooterHighScore(newScore);
        localStorage.setItem('footerShooterHighScore', newScore.toString());
      }

      // Create new target
      setTimeout(() => {
        const newTarget = {
          id: Date.now(),
          x: Math.random() * 70 + 15,
          y: Math.random() * 60 + 20,
          active: true,
          points: Math.floor(Math.random() * 20) + 10
        };

        setShooterTargets(prev =>
          prev.map(t => t.id === targetId ? { ...t, active: false } : t).concat([newTarget])
        );

        // Remove inactive target after animation
        setTimeout(() => {
          setShooterTargets(prev => prev.filter(t => t.id !== targetId));
        }, 500);

      }, 100);
    }
  };

  const restartMemoryGame = () => {
    setFlippedCards([]);
    setMatchedCards([]);
    setMoves(0);
    initializeGame();
  };

  const footerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  };

  const expandVariants = {
    collapsed: { height: 'auto', opacity: 1 },
    expanded: {
      height: 'auto',
      opacity: 1,
      transition: { duration: 0.3, ease: "easeInOut" }
    }
  };

  const iconVariants = {
    hover: {
      scale: 1.2,
      rotate: 360,
      transition: { duration: 0.3 }
    },
    float: {
      y: [0, -5, 0],
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <motion.footer
      variants={footerVariants}
      initial="hidden"
      animate="visible"
      className="text-white mt-auto"
      style={{
        background: currentMode === 'Dark'
          ? 'linear-gradient(135deg, #1f2937 0%, #111827 100%)'
          : `linear-gradient(135deg, ${currentColor} 0%, #1e40af 100%)`
      }}
    >
      {/* Collapsed Footer Bar */}
      <div className="px-4 py-3 sm:px-6 lg:px-8 border-t border-white/20">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div
                variants={iconVariants}
                whileHover="hover"
                className="p-1 bg-white/10 backdrop-blur-sm rounded-lg"
              >
                <img src={logo} alt="DigitalVidyaSaarthi Logo" className="h-8 w-10 object-contain" />
              </motion.div>
              <div>
                <h3 className="font-bold text-sm bg-gradient-to-r from-blue-300 to-purple-300 bg-clip-text text-transparent">
                  DigitalVidyaSaarthi
                </h3>
                <p className="text-xs opacity-75">Education Management System</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-xs">
                <span>© {currentYear} Made with</span>
                <motion.div
                  animate={{
                    scale: [1, 1.2, 1],
                    color: ['#ef4444', '#f97316', '#ef4444']
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  <FaHeart className="text-red-500" />
                </motion.div>
                <span>for education</span>
              </div>

              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors flex items-center gap-2 text-sm"
              >
                {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
                <span className="hidden sm:inline">{isExpanded ? 'Less' : 'More'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="py-6 border-t border-white/10">
              <div className="max-w-7xl mx-auto">
                {/* Expanded Content - Justified Layout */}
                <div className="flex flex-col lg:flex-row justify-between gap-6">
                  {/* Brand Section */}
                  <div className="space-y-4 lg:max-w-xs">
                    <div className="flex items-center gap-3">
                      <motion.div
                        variants={iconVariants}
                        whileHover="hover"
                        className="p-1 bg-white/10 backdrop-blur-sm rounded-lg"
                      >
                        <img src={logo} alt="DigitalVidyaSaarthi Logo" className="h-10 w-12 object-contain" />
                      </motion.div>
                      <div>
                        <h3 className="text-lg font-bold bg-gradient-to-r from-blue-300 to-purple-300 bg-clip-text text-transparent">
                          DigitalVidyaSaarthi
                        </h3>
                        <p className="text-sm text-blue-200"><FaCog className="inline mr-1" />EMS Platform</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-300 leading-relaxed">
                      <BsLightningCharge className="inline mr-1 text-yellow-400" />
                      Empowering institutions with digital solutions for modern learning.
                    </p>
                  </div>

                  {/* Quick Stats */}
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold text-blue-300">Platform Stats</h4>
                    <div className="space-y-3">
                      <motion.div className="flex items-center gap-3" variants={iconVariants} animate="float">
                        <FaUsers className="text-green-400" />
                        <span className="text-sm">Students & Teachers</span>
                      </motion.div>
                      <motion.div className="flex items-center gap-3" variants={iconVariants} animate="float">
                        <MdSchool className="text-yellow-400" />
                        <span className="text-sm">Academic Excellence</span>
                      </motion.div>
                      <motion.div className="flex items-center gap-3" variants={iconVariants} animate="float">
                        <FaChartLine className="text-purple-400" />
                        <span className="text-sm">Performance Analytics</span>
                      </motion.div>
                    </div>
                  </div>

                  {/* Features */}
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold text-blue-300 flex items-center gap-2">
                      <BsLightningCharge className="text-orange-400" />
                      Key Features
                    </h4>
                    <div className="space-y-2 text-sm text-gray-300">
                      <div className="flex items-center gap-2">
                        <BsGraphUp className="text-green-400" />
                        Comprehensive Dashboards
                      </div>
                      <div className="flex items-center gap-2">
                        <FaCog className="text-blue-400" />
                        Exam & Assessment Management
                      </div>
                      <div className="flex items-center gap-2">
                        <AiFillDatabase className="text-red-400" />
                        Fee Collection System
                      </div>
                      <div className="flex items-center gap-2">
                        <FaMagic className="text-purple-400" />
                        Mobile-Responsive Design
                      </div>
                      <div className="flex items-center gap-2">
                        <AiOutlineSecurityScan className="text-yellow-400" />
                        Secure Data Management
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions & Game */}
                  <div className="space-y-4 lg:max-w-sm">
                    <h4 className="text-lg font-semibold text-blue-300 flex items-center gap-2">
                      <FaRocket className="text-orange-400" />
                      Quick Actions
                    </h4>

                    {/* Game Toggle Button */}
                    {!showGame && (
                      <motion.button
                        onClick={() => setShowGame(true)}
                        whileHover={{
                          scale: 1.05,
                          rotate: [0, -2, 2, -2, 0],
                        }}
                        animate={{
                          boxShadow: [
                            "0 0 0 0px rgba(255, 255, 255, 0.2)",
                            "0 0 0 10px rgba(255, 255, 255, 0)",
                          ]
                        }}
                        transition={{
                          scale: { duration: 0.2 },
                          rotate: { duration: 0.6, repeat: Infinity, repeatDelay: 2 },
                          boxShadow: { duration: 1.5, repeat: Infinity }
                        }}
                        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-3 px-4 rounded-lg font-semibold flex items-center justify-center gap-3 shadow-lg"
                      >
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        >
                          <FaGamepad className="text-xl" />
                        </motion.div>
                        <span>🎮 Fun Games Zone</span>
                      </motion.button>
                    )}

                    {/* Support Info */}
                    {!showGame && (
                      <div className="space-y-2 text-sm text-gray-300">
                        <div className="flex items-center gap-2">
                          <BiSupport className="text-blue-400" />
                          24/7 Technical Support
                        </div>
                        <div className="flex items-center gap-2">
                          <AiOutlineSecurityScan className="text-red-400" />
                          Data Security & Privacy
                        </div>
                        <p className="text-xs">Need help? Contact our support team for assistance.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game Selection Modal */}
      <AnimatePresence>
        {showGame && !selectedGame && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 w-full max-w-lg mx-4 rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-center">
                <FaGamepad className="text-4xl text-white mx-auto mb-4" />
                <h3 className="text-white font-bold text-2xl mb-2">Choose Your Game!</h3>
                <p className="text-purple-200">Select a game to play and challenge yourself</p>
              </div>
              <div className="p-6 space-y-4">
                <motion.button
                  onClick={() => {
                    setSelectedGame('memory');
                    initializeMemoryGame();
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white py-4 px-6 rounded-xl font-semibold flex items-center justify-center gap-3 shadow-lg"
                >
                  <FaStar className="text-xl" />
                  🧠 Memory Match Game
                </motion.button>
                <motion.button
                  onClick={() => {
                    setSelectedGame('invaders');
                    // TODO: initializeSpaceInvaders();
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full bg-gradient-to-r from-red-500 to-orange-600 hover:from-red-600 hover:to-orange-700 text-white py-4 px-6 rounded-xl font-semibold flex items-center justify-center gap-3 shadow-lg"
                >
                  <FaRocket className="text-xl" />
                  👾 Space Invaders
                </motion.button>
                <motion.button
                  onClick={() => {
                    setSelectedGame('dino');
                    // TODO: initializeDinoGame();
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white py-4 px-6 rounded-xl font-semibold flex items-center justify-center gap-3 shadow-lg"
                >
                  <FaRocket className="text-xl rotate-90" />
                  🦕 Chrome Dino
                </motion.button>
                <motion.button
                  onClick={closeGame}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full bg-gray-600 hover:bg-gray-700 text-white py-3 px-6 rounded-xl font-semibold"
                >
                  Close
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Memory Game Full Screen */}
      <AnimatePresence>
        {showGame && selectedGame === 'memory' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 w-full max-w-4xl rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Game Header */}
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <FaTrophy className="text-yellow-400 text-xl" />
                  <div>
                    <h3 className="text-white font-bold text-lg">Memory Game Challenge</h3>
                    <p className="text-purple-200 text-sm">Match the education-themed pairs!</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="text-white font-semibold">Score</div>
                    <div className="text-yellow-400 font-bold">{Math.max(0, 100 - moves * 5)}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-white font-semibold">High Score</div>
                    <div className="text-yellow-400 font-bold">{highScore}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-white font-semibold">Moves</div>
                    <div className="text-purple-200 font-bold">{moves}</div>
                  </div>
                  <motion.button
                    onClick={restartMemoryGame}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg transition-colors mr-2"
                    title="Restart Game"
                  >
                    <FaPlay />
                  </motion.button>
                  <motion.button
                    onClick={closeGame}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-colors"
                  >
                    <FaTimes />
                  </motion.button>
                </div>
              </div>

              {/* Game Board */}
              <div className="p-6">
                <div className="grid grid-cols-4 gap-4 max-w-2xl mx-auto">
                  {gameCards.map((card) => (
                    <motion.div
                      key={card.id}
                      onClick={() => handleCardClick(card.id)}
                      className={`aspect-square rounded-lg cursor-pointer transition-all duration-300 flex items-center justify-center text-3xl ${
                        flippedCards.includes(card.id) || matchedCards.includes(card.id)
                          ? 'bg-gradient-to-br from-green-400 to-blue-500 text-white'
                          : 'bg-gradient-to-br from-white to-gray-200 hover:from-yellow-200 hover:to-orange-200'
                      }`}
                      whileHover={!flippedCards.includes(card.id) && !matchedCards.includes(card.id) ? { scale: 1.05 } : {}}
                      whileTap={!flippedCards.includes(card.id) && !matchedCards.includes(card.id) ? { scale: 0.95 } : {}}
                      animate={{
                        rotateY: flippedCards.includes(card.id) || matchedCards.includes(card.id) ? 0 : 180,
                      }}
                      transition={{ duration: 0.3 }}
                    >
                      <motion.div
                        animate={{
                          rotateY: flippedCards.includes(card.id) || matchedCards.includes(card.id) ? 0 : 180,
                        }}
                        transition={{ duration: 0.3 }}
                        className="w-full h-full flex items-center justify-center"
                      >
                        {flippedCards.includes(card.id) || matchedCards.includes(card.id) ? (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.1, type: "spring" }}
                          >
                            {card.icon}
                          </motion.span>
                        ) : (
                          <span className="text-gray-600">?</span>
                        )}
                      </motion.div>
                    </motion.div>
                  ))}
                </div>

                {/* Game Completion */}
                {matchedCards.length === gameCards.length && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="mt-6 text-center"
                  >
                    <motion.div
                      animate={{ rotate: [0, 360] }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="inline-block"
                    >
                      <FaStar className="text-4xl text-yellow-400" />
                    </motion.div>
                    <h4 className="text-2xl font-bold text-white mt-2">
                      🎉 Congratulations! 🎉
                    </h4>
                    <p className="text-purple-200">
                      You completed the game in {moves} moves! Score: {Math.max(0, 100 - moves * 5)}
                    </p>
                    {Math.max(0, 100 - moves * 5) === highScore && (
                      <p className="text-yellow-400 font-bold text-lg">
                        🏆 New High Score! 🏆
                      </p>
                    )}
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Space Invaders Game Full Screen */}
      <AnimatePresence>
        {showGame && selectedGame === 'invaders' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-gradient-to-br from-black via-gray-900 to-purple-900 w-full max-w-5xl rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden mx-4"
            >
              {/* Game Header */}
              <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <motion.div
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  >
                    <FaRocket className="text-yellow-400 text-xl" />
                  </motion.div>
                  <div>
                    <h3 className="text-white font-bold text-lg">👾 Space Invaders Challenge</h3>
                    <p className="text-blue-200 text-sm">Destroy alien invaders with your laser fire!</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="text-white font-semibold">Score</div>
                    <div className="text-yellow-400 font-bold">{invaderScore}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-white font-semibold">High Score</div>
                    <div className="text-yellow-400 font-bold">{invaderHighScore}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-white font-semibold">Speed</div>
                    <div className="text-green-400 font-bold">x{gameSpeed.toFixed(1)}</div>
                  </div>
                  <motion.button
                    onClick={closeGame}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-colors"
                  >
                    <FaTimes />
                  </motion.button>
                </div>
              </div>

              {/* Game Board */}
              <div className="p-6 relative">
                <div className="relative bg-gradient-to-b from-black via-purple-950 to-blue-950 rounded-lg overflow-hidden border border-purple-500/50" style={{ height: '500px' }}>
                  {/* Stars Background */}
                  <div className="absolute inset-0 opacity-30">
                    {[...Array(50)].map((_, i) => (
                      <div
                        key={i}
                        className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
                        style={{
                          left: `${Math.random() * 100}%`,
                          top: `${Math.random() * 100}%`,
                          animationDelay: `${Math.random() * 3}s`
                        }}
                      />
                    ))}
                  </div>

                  {/* Player Ship */}
                  <motion.div
                    className="absolute bottom-4 text-2xl cursor-none pointer-events-none select-none"
                    style={{ left: `${playerX}%` }}
                    animate={{ x: 0 }}
                  >
                    🚀
                  </motion.div>

                  {/* Bullets */}
                  {bullets.map((bullet, index) => (
                    <motion.div
                      key={`bullet-${index}`}
                      className="absolute w-1 h-4 bg-cyan-400 rounded-full"
                      style={{
                        left: `${bullet.x}%`,
                        bottom: `${bullet.y}%`,
                      }}
                      animate={{ y: -500 }}
                      transition={{ duration: 0.8, ease: "linear" }}
                    />
                  ))}

                  {/* Invaders */}
                  {invaders.map((invader, index) => (
                    <motion.div
                      key={`invader-${index}`}
                      className="absolute text-xl animate-pulse"
                      style={{
                        left: `${invader.x}%`,
                        top: `${invader.y}%`,
                      }}
                      animate={{
                        x: invader.direction === 'right' ? [0, 10, 0] : [0, -10, 0],
                      }}
                      transition={{
                        x: {
                          duration: gameSpeed < 3 ? 2 : gameSpeed < 5 ? 1.5 : 1,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }
                      }}
                    >
                      👽
                    </motion.div>
                  ))}

                  {/* Invader Bullets */}
                  {invaderBullets.map((bullet, index) => (
                    <motion.div
                      key={`invader-bullet-${index}`}
                      className="absolute w-1 h-4 bg-red-400 rounded-full"
                      style={{
                        left: `${bullet.x}%`,
                        top: `${bullet.y}%`,
                      }}
                      animate={{ y: 500 }}
                      transition={{ duration: 1.5, ease: "linear" }}
                    />
                  ))}

                  {/* Instructions */}
                  <div className="absolute bottom-2 left-2 right-2 text-center">
                    <p className="text-white text-xs bg-black/50 rounded px-3 py-1 backdrop-blur-sm">
                      Move mouse to control ship | Auto-firing | Speed increases every minute!
                    </p>
                  </div>
                </div>

                {/* Game Controls */}
                <div className="mt-6 flex justify-center gap-4">
                  {!gameRunning && (
                    <motion.button
                      onClick={() => {
                        setGameRunning(true);
                        setGameStartTime(Date.now());
                        // Initialize game here
                      }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2"
                    >
                      <FaPlay />
                      Start Game
                    </motion.button>
                  )}

                  {gameRunning && (
                    <motion.button
                      onClick={() => setGameRunning(false)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2"
                    >
                      <FaPause />
                      Pause
                    </motion.button>
                  )}
                </div>

                {/* High Score Celebration */}
                {invaderScore > 0 && invaderScore === invaderHighScore && invaderScore > 100 && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="mt-6 text-center"
                  >
                    <motion.div
                      animate={{ rotate: [0, 360] }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="inline-block"
                    >
                      <FaTrophy className="text-4xl text-yellow-400" />
                    </motion.div>
                    <h4 className="text-2xl font-bold text-white mt-2">
                      🏆 New Space Invaders High Score! 🏆
                    </h4>
                    <p className="text-purple-200">
                      Outer space conqueror! Invaders trembled before you! Score: {invaderScore}
                    </p>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chrome Dino Game Full Screen */}
      <AnimatePresence>
        {showGame && selectedGame === 'dino' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-gradient-to-br from-green-900 via-teal-900 to-blue-900 w-full max-w-5xl rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden mx-4"
            >
              {/* Game Header */}
              <div className="bg-gradient-to-r from-green-500 to-teal-500 p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <motion.div
                    animate={{ y: dinoJumping ? [-10, 0, -10] : 0 }}
                    transition={{ duration: 0.6, repeat: dinoJumping ? 0 : Infinity, ease: "easeInOut" }}
                  >
                    <span className="text-2xl">🦕</span>
                  </motion.div>
                  <div>
                    <h3 className="text-white font-bold text-lg">🦕 Chrome Dino Challenge</h3>
                    <p className="text-green-200 text-sm">Just like Chrome's offline dino game!</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="text-white font-semibold">Score</div>
                    <div className="text-yellow-400 font-bold">{dinoScore}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-white font-semibold">High Score</div>
                    <div className="text-yellow-400 font-bold">{dinoHighScore}</div>
                  </div>
                  {dinoGameOver && (
                    <div className="text-center">
                      <div className="text-red-400 font-bold">GAME OVER</div>
                    </div>
                  )}
                  <motion.button
                    onClick={closeGame}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-colors"
                  >
                    <FaTimes />
                  </motion.button>
                </div>
              </div>

              {/* Game Board */}
              <div className="p-6 relative">
                <div
                  className="relative bg-gradient-to-b from-cyan-200 to-green-300 rounded-lg overflow-hidden cursor-pointer border border-green-600/50"
                  style={{ height: '300px' }}
                  onClick={() => {
                    if (!dinoJumping) {
                      setDinoJumping(true);
                      setTimeout(() => setDinoJumping(false), 600);
                    }
                  }}
                >
                  {/* Ground */}
                  <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-brown-600 to-brown-400">
                    {/* Ground Pattern */}
                    <div className="flex">
                      {[...Array(20)].map((_, i) => (
                        <div
                          key={i}
                          className="w-16 h-2 bg-brown-800 mt-8"
                          style={{ animationDuration: '2s' }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Dino */}
                  <motion.div
                    className="absolute bottom-16 left-20 text-3xl select-none pointer-events-none"
                    animate={{
                      y: dinoJumping ? [-40, -100, -40] : 0,
                      rotate: dinoGameOver ? [0, 90] : 0
                    }}
                    transition={{
                      y: { duration: 0.6, ease: dinoJumping ? "easeOut" : "easeIn" },
                      rotate: { duration: 0.3 }
                    }}
                  >
                    {dinoGameOver ? '💀' : '🦕'}
                  </motion.div>

                  {/* Obstacles */}
                  {obstacles.map((obstacle, index) => (
                    <motion.div
                      key={`obstacle-${index}`}
                      className={`absolute bottom-16 text-2xl ${obstacle.type === 'cactus' ? 'text-green-700' : 'text-yellow-700'}`}
                      style={{
                        left: `${obstacle.x}%`,
                      }}
                      animate={{ x: [0, -100] }}
                      transition={{ duration: 3, ease: "linear" }}
                    >
                      {obstacle.type === 'cactus' ? '🌵' : '🦴'}
                    </motion.div>
                  ))}

                  {/* Clouds */}
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute text-3xl opacity-60"
                      style={{
                        top: `${20 + i * 15}%`,
                        left: `${20 + i * 25}%`
                      }}
                      animate={{ x: [0, 10, 0] }}
                      transition={{
                        duration: 4 + Math.random() * 2,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: Math.random() * 2
                      }}
                    >
                      ☁️
                    </motion.div>
                  ))}

                  {/* Instructions */}
                  <div className="absolute top-2 left-2 right-2 text-center">
                    <p className="text-white text-xs bg-black/50 rounded px-3 py-1 backdrop-blur-sm">
                      Click or press SPACE to jump! Avoid obstacles!
                    </p>
                  </div>
                </div>

                {/* Game Controls */}
                <div className="mt-6 flex justify-center gap-4">
                  {!dinoGameOver && (
                    <motion.button
                      onClick={() => {
                        // Start game
                      }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2"
                    >
                      <FaPlay />
                      Start Chrome Dino
                    </motion.button>
                  )}

                  {dinoGameOver && (
                    <motion.button
                      onClick={() => {
                        setDinoGameOver(false);
                        setDinoScore(0);
                        // Reset game
                      }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2"
                    >
                      <FaPlay />
                      Play Again
                    </motion.button>
                  )}
                </div>

                {/* High Score Celebration */}
                {dinoScore > 0 && dinoScore === dinoHighScore && dinoScore > 50 && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="mt-6 text-center"
                  >
                    <motion.div
                      animate={{ rotate: [0, 360] }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="inline-block"
                    >
                      <FaTrophy className="text-4xl text-yellow-400" />
                    </motion.div>
                    <h4 className="text-2xl font-bold text-white mt-2">
                      🏆 New Dino High Score! 🏆
                    </h4>
                    <p className="text-green-200">
                      Dino champion! You've mastered the prehistoric jumps! Score: {dinoScore}
                    </p>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Decorative Bottom Border */}
      <div className="h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500"></div>
    </motion.footer>
  );
};

export default Footer;
