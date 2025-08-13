"use client";

import React, { useState, useCallback, useEffect } from 'react';
import GameBoard from '@/components/game/game-board';
import StartScreen from '@/components/game/start-screen';
import GameOverScreen from '@/components/game/game-over-screen';
import PauseScreen from '@/components/game/pause-screen';
import Scoreboard from '@/components/game/scoreboard';
import type { GameSettings } from '@/types/game-types';
import { adjustDifficulty } from '@/app/actions';
import { useGameSounds } from '@/hooks/use-game-sounds';

type GameStatus = 'start' | 'playing' | 'paused' | 'gameOver';

export default function Home() {
  const [status, setStatus] = useState<GameStatus>('start');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(3);
  const [highScore, setHighScore] = useState(0);
  const [gameSettings, setGameSettings] = useState<GameSettings>({
    gameSpeedMultiplier: 1.0,
    enemyFireRateMultiplier: 1.0,
    enemyMovementPattern: 'random',
  });
  
  const { init: initSounds, playStartSound, playMusic, stopMusic } = useGameSounds();

  useEffect(() => {
    const storedHighScore = localStorage.getItem('nebulaDefenderHighScore');
    if (storedHighScore) {
      setHighScore(parseInt(storedHighScore, 10));
    }
  }, []);

  const handleStart = useCallback(() => {
    initSounds();
    playStartSound();
    playMusic();
    setScore(0);
    setLevel(1);
    setLives(3);
    setStatus('playing');
  }, [initSounds, playStartSound, playMusic]);

  const handlePause = useCallback((isPaused: boolean) => {
    setStatus(isPaused ? 'paused' : 'playing');
  }, []);

  const handleGameOver = useCallback((finalScore: number) => {
    stopMusic();
    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem('nebulaDefenderHighScore', finalScore.toString());
    }
    setStatus('gameOver');
  }, [highScore, stopMusic]);

  const handleLevelUp = useCallback(async (currentLevel: number, livesRemaining: number, enemiesRemaining: number, accuracy: number) => {
    setLevel(currentLevel + 1);
    try {
      const newSettings = await adjustDifficulty({
        score,
        level: currentLevel + 1,
        livesRemaining,
        enemiesRemaining,
        accuracy
      });
      setGameSettings(newSettings);
    } catch (error) {
      console.error("Failed to adjust difficulty:", error);
    }
  }, [score]);


  const renderGameStatus = () => {
    switch (status) {
      case 'start':
        return <StartScreen onStart={handleStart} highScore={highScore} />;
      case 'playing':
      case 'paused':
        return (
          <>
            <Scoreboard score={score} highScore={highScore} level={level} lives={lives} />
            <GameBoard
              onScoreChange={setScore}
              onLifeChange={setLives}
              onGameOver={handleGameOver}
              onPauseToggle={handlePause}
              onLevelUp={handleLevelUp}
              isPaused={status === 'paused'}
              settings={gameSettings}
              level={level}
              lives={lives}
            />
            {status === 'paused' && <PauseScreen />}
          </>
        );
      case 'gameOver':
        return <GameOverScreen score={score} onRestart={handleStart} />;
      default:
        return <StartScreen onStart={handleStart} highScore={highScore} />;
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground font-body p-4">
      <div className="relative w-full max-w-4xl mx-auto aspect-[4/3] border-4 border-primary/50 rounded-lg shadow-2xl shadow-primary/20 bg-black flex flex-col items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20"></div>
        {status !== 'playing' && status !== 'paused' && (
          <h1 className="font-headline text-4xl md:text-6xl font-bold text-primary text-glow absolute top-4 md:top-8 z-20">
            NEBULA DEFENDER
          </h1>
        )}
        {renderGameStatus()}
      </div>
    </main>
  );
}
