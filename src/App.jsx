import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ParkScene from './components/ParkScene';
import './App.css';

/*
  RPG Date Night — Flow:
  0 → Intro card
  1 → Character walks in from distance (tiny → big)
  2 → Arrives at flower, picks it up
  3 → Walks to left side, "Tap to talk" prompt above
  4 → Character stays left, RPG dialog on right types question
  5 → YES / NO buttons (NO dodges)
  6 → Victory
*/

function App() {
  const [step, setStep] = useState(0);

  const question = "Garima, will you go on a date with me?";
  const [typedText, setTypedText] = useState("");
  const [showCursor, setShowCursor] = useState(true);

  const [noOffset, setNoOffset] = useState({ x: 0, y: 0 });
  const [sparkles, setSparkles] = useState([]);

  // Step 1 → 2
  useEffect(() => {
    if (step === 1) {
      const t = setTimeout(() => setStep(2), 2800);
      return () => clearTimeout(t);
    }
  }, [step]);

  // Step 2 → 3
  useEffect(() => {
    if (step === 2) {
      setSparkles(
        Array.from({ length: 8 }, (_, i) => ({
          id: i,
          x: (Math.random() - 0.5) * 100,
          y: -Math.random() * 80 - 20,
        }))
      );
      const t = setTimeout(() => {
        setSparkles([]);
        setStep(3);
      }, 1200);
      return () => clearTimeout(t);
    }
  }, [step]);

  // Step 4: Typing
  useEffect(() => {
    if (step === 4) {
      setTypedText("");
      setShowCursor(true);
      let i = 0;
      const interval = setInterval(() => {
        setTypedText(question.slice(0, i + 1));
        i++;
        if (i >= question.length) {
          clearInterval(interval);
          setShowCursor(false);
          setTimeout(() => setStep(5), 500);
        }
      }, 60);
      return () => clearInterval(interval);
    }
  }, [step]);

  const handleDodge = useCallback(() => {
    setNoOffset({
      x: (Math.random() - 0.5) * 350,
      y: (Math.random() - 0.5) * 180,
    });
  }, []);

  const confettiColors = ['#ff7eb3', '#ff758c', '#00d2ff', '#ffeaa7', '#ffb88c', '#a29bfe', '#55efc4', '#fd79a8'];
  const confetti = step === 6
    ? Array.from({ length: 70 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}vw`,
        color: confettiColors[i % confettiColors.length],
        duration: 2.5 + Math.random() * 2.5,
        delay: Math.random() * 2,
        width: 7 + Math.random() * 10,
        height: 7 + Math.random() * 14,
      }))
    : [];
  const charAnim = {
    enter: {
      scale: [0.15, 0.45],
      bottom: ['50%', '8%'],
      left: ['48%', '58%'],
      opacity: [0, 1],
      transition: { duration: 2.8, ease: 'easeOut' },
    },
    atFlower: {
      scale: 0.45,
      bottom: '8%',
      left: '58%',
      transition: { duration: 0.3 },
    },
    prompt: {
      scale: 0.55,
      bottom: '5%',
      left: '25%',
      transition: { duration: 1.5, ease: 'easeInOut' },
    },
    dialog: {
      scale: 1.6,
      bottom: '-5%',
      left: '18%',
      transition: { duration: 1.2, ease: 'easeInOut' },
    },
  };

  const currentCharAnim = step === 1 ? 'enter' : step === 2 ? 'atFlower' : step === 3 ? 'prompt' : 'dialog';

  return (
    <>
      <ParkScene />

      {confetti.map(c => (
        <div
          key={c.id}
          className="confetti-piece"
          style={{
            left: c.left,
            backgroundColor: c.color,
            width: c.width,
            height: c.height,
            animationDuration: `${c.duration}s`,
            animationDelay: `${c.delay}s`,
          }}
        />
      ))}

      {/* UI Layer */}
      <div className="game-layer">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="intro"
              className="rpg-box intro-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
            >
              <div className="intro-icon">💌</div>
              <h1 className="intro-title">Hey Garima ✨</h1>
              <p className="intro-subtitle">A special quest awaits you...</p>
              <button className="btn-begin" onClick={() => setStep(1)}>
                Press Start
              </button>
            </motion.div>
          )}

          {step === 6 && (
            <motion.div
              key="victory"
              className="rpg-box victory-card"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', bounce: 0.4, duration: 0.7 }}
            >
              <div className="victory-emoji">💌✨</div>
              <h1 className="victory-title">It's a Date!</h1>
              <p className="victory-message">
                I'll pick you up at <span className="victory-time">4 PM</span> ✨
              </p>
              <p className="victory-ps">
                P.S. do not forget the chocolates 🍫
              </p>
              <div className="victory-hearts">💖 💖 💖</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ===== CHARACTER ===== */}
      <AnimatePresence>
        {step >= 1 && step <= 5 && (
          <div className="character-layer">
            <motion.div
              className="character-wrapper"
              variants={charAnim}
              initial={false}
              animate={currentCharAnim}
              style={{ position: 'absolute' }}
            >
              <img src="/avatar.png" alt="Me" className="character-img" />

              {step >= 2 && (
                <motion.img
                  src="/flower.png"
                  alt="Rose"
                  className="flower-held"
                  initial={{ opacity: 0, scale: 0, rotate: -45 }}
                  animate={{ opacity: 1, scale: 1, rotate: -15 }}
                  transition={{ type: 'spring', bounce: 0.6 }}
                />
              )}

              {sparkles.map(s => (
                <div
                  key={s.id}
                  className="sparkle"
                  style={{
                    left: `calc(50% + ${s.x}px)`,
                    top: `calc(50% + ${s.y}px)`,
                    animationDelay: `${s.id * 0.08}s`,
                  }}
                />
              ))}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FLOWER ON GROUND */}
      <AnimatePresence>
        {step >= 1 && step < 2 && (
          <motion.div
            className="flower-ground"
            style={{ bottom: '8%', left: '58%' }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0, y: -25 }}
            transition={{ duration: 0.4 }}
          >
            <img src="/flower.png" alt="Rose" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* TAP TO TALK — positioned above the character when at left */}
      <AnimatePresence>
        {step === 3 && (
          <motion.div
            className="interact-prompt"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ delay: 1.2, duration: 0.3 }}
            onClick={() => setStep(4)}
          >
            <div className="rpg-box prompt-bubble">▶ Tap to talk</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DIALOG — positioned on the RIGHT side so character is visible on LEFT */}
      <AnimatePresence>
        {(step === 4 || step === 5) && (
          <motion.div
            className="rpg-box dialog-panel"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.4 }}
          >
            <h2 className="dialog-question">
              {typedText}
              {showCursor && step === 4 && <span className="typing-cursor" />}
            </h2>

            {step === 5 && (
              <motion.div
                className="choice-buttons"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                <button className="btn-choice btn-yes" onClick={() => setStep(6)}>
                  Yes!
                </button>
                <motion.button
                  className="btn-choice btn-no"
                  animate={{ x: noOffset.x, y: noOffset.y }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                  onMouseEnter={handleDodge}
                  onTouchStart={handleDodge}
                  onClick={handleDodge}
                >
                  No
                </motion.button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default App;
