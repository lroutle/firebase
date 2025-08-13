"use client";

import React, { useEffect, useReducer, useRef, useCallback } from 'react';
import type { GameState, GameProps, Action } from '@/types/game-types';
import { PlayerIcon, AlienIcon, ShieldBlock } from '@/components/game/icons';
import { useGameSounds } from '@/hooks/use-game-sounds';
import * as C from '@/lib/game-constants';

type GameStatus = 'playing' | 'level-up' | 'game-over' | 'life-lost';

const initialState: GameState = {
  player: { x: C.BOARD_WIDTH / 2 - C.PLAYER_WIDTH / 2 },
  aliens: [],
  alienDirection: 'right',
  lasers: [],
  shields: [],
  explosions: [],
  time: 0,
  score: 0,
  shotsFired: 0,
  shotsHit: 0,
  isPlayerHit: false,
  playerHitTime: 0,
  gameStatus: 'playing',
};

function createInitialState(level: number): GameState {
  const shields = Array.from({ length: 4 }, (_, i) => ({
    x: (C.BOARD_WIDTH / 5) * (i + 1) - C.SHIELD_WIDTH / 2,
    y: C.SHIELD_Y_POSITION,
    grid: Array(C.SHIELD_GRID_HEIGHT).fill(0).map(() => Array(C.SHIELD_GRID_WIDTH).fill(C.SHIELD_PIXEL_HEALTH)),
  }));

  const aliens = [];
  const alienRows = C.ALIEN_ROWS + Math.min(Math.floor(level/3), 2);
  for (let row = 0; row < alienRows; row++) {
    for (let col = 0; col < C.ALIEN_COLS; col++) {
      aliens.push({
        x: col * (C.ALIEN_WIDTH + C.ALIEN_SPACING) + C.ALIEN_X_OFFSET,
        y: row * (C.ALIEN_HEIGHT + C.ALIEN_SPACING) + C.ALIEN_Y_OFFSET,
        type: (row % 3) + 1,
      });
    }
  }

  return { ...initialState, shields, aliens, gameStatus: 'playing' };
}

function gameReducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'RESET_LEVEL':
      const newAliensList = [];
      const alienRowsForLevel = C.ALIEN_ROWS + Math.min(Math.floor(action.level / 3), 2);
      for (let row = 0; row < alienRowsForLevel; row++) {
        for (let col = 0; col < C.ALIEN_COLS; col++) {
          newAliensList.push({
            x: col * (C.ALIEN_WIDTH + C.ALIEN_SPACING) + C.ALIEN_X_OFFSET,
            y: row * (C.ALIEN_HEIGHT + C.ALIEN_SPACING) + C.ALIEN_Y_OFFSET,
            type: (row % 3) + 1,
          });
        }
      }
      return {
        ...state,
        aliens: newAliensList,
        gameStatus: 'playing',
        isPlayerHit: false,
        lasers: [],
        player: { x: C.BOARD_WIDTH / 2 - C.PLAYER_WIDTH / 2 },
      };
    case 'RESET_PLAYER':
        return {
            ...state,
            isPlayerHit: false,
            player: { x: C.BOARD_WIDTH / 2 - C.PLAYER_WIDTH / 2 },
            lasers: state.lasers.filter(l => l.type === 'player'),
            gameStatus: 'playing',
        };
    case 'RESET':
        return createInitialState(action.level);
    case 'TICK':
      if (state.gameStatus !== 'playing') return state;

      if (state.isPlayerHit) {
        if (state.time > state.playerHitTime + C.PLAYER_HIT_TIMEOUT) {
            return {
                ...state,
                isPlayerHit: false,
                player: { x: C.BOARD_WIDTH / 2 - C.PLAYER_WIDTH / 2 },
                lasers: state.lasers.filter(l => l.type === 'player'),
                gameStatus: 'life-lost',
            };
        }
        return { ...state, time: state.time + 1 };
      }

      let newState = { ...state, time: state.time + 1, explosions: state.explosions.filter(e => state.time < e.time + C.EXPLOSION_DURATION) };
      let { aliens, alienDirection, lasers, shields, score, shotsHit } = newState;
      const { player } = newState;
      
      const moveAmount = C.ALIEN_MOVE_SPEED * action.settings.gameSpeedMultiplier;

      let wallHit = false;
      const newAliens = aliens.map(alien => {
        const newX = alien.x + (alienDirection === 'right' ? moveAmount : -moveAmount);
        if (newX < 0 || newX > C.BOARD_WIDTH - C.ALIEN_WIDTH) {
          wallHit = true;
        }
        return { ...alien, x: newX };
      });

      if (wallHit) {
        alienDirection = alienDirection === 'right' ? 'left' : 'right';
        newAliens.forEach(a => a.y += C.ALIEN_DROP_SPEED);
      }
      
      const fireRate = (C.ALIEN_FIRE_RATE / action.settings.enemyFireRateMultiplier) / (action.level * 0.5 + 1);
      if (Math.random() < fireRate && newAliens.length > 0) {
        const firingAlien = newAliens[Math.floor(Math.random() * newAliens.length)];
        lasers.push({
            x: firingAlien.x + C.ALIEN_WIDTH / 2,
            y: firingAlien.y + C.ALIEN_HEIGHT,
            type: 'alien'
        });
        action.sounds.playAlienShootSound();
      }

      const remainingLasers: GameState['lasers'] = [];
      for (const laser of lasers) {
        laser.y += laser.type === 'player' ? -C.LASER_SPEED : C.LASER_SPEED;

        let laserAlive = laser.y > 0 && laser.y < C.BOARD_HEIGHT;

        if (laser.type === 'player') {
          const hitAlienIndex = newAliens.findIndex(a =>
            laser.x > a.x && laser.x < a.x + C.ALIEN_WIDTH && laser.y > a.y && laser.y < a.y + C.ALIEN_HEIGHT
          );
          if (hitAlienIndex !== -1) {
            score += 10 * newAliens[hitAlienIndex].type;
            newState.explosions.push({ x: newAliens[hitAlienIndex].x, y: newAliens[hitAlienIndex].y, time: newState.time });
            newAliens.splice(hitAlienIndex, 1);
            laserAlive = false;
            shotsHit++;
            action.sounds.playExplosionSound();
          }
        } else { // Alien laser
          if (laser.x > player.x && laser.x < player.x + C.PLAYER_WIDTH && laser.y > C.PLAYER_Y_POSITION && laser.y < C.PLAYER_Y_POSITION + C.PLAYER_HEIGHT) {
            newState.isPlayerHit = true;
            newState.playerHitTime = newState.time;
            laserAlive = false;
            action.sounds.playPlayerExplosionSound();
          }
        }

        for(const shield of shields) {
            if (laser.y > shield.y && laser.y < shield.y + C.SHIELD_HEIGHT) {
                const pixelX = Math.floor(((laser.x - shield.x) / C.SHIELD_WIDTH) * C.SHIELD_GRID_WIDTH);
                const pixelY = Math.floor(((laser.y - shield.y) / C.SHIELD_HEIGHT) * C.SHIELD_GRID_HEIGHT);
                if (pixelX >= 0 && pixelX < C.SHIELD_GRID_WIDTH && pixelY >= 0 && pixelY < C.SHIELD_GRID_HEIGHT && shield.grid[pixelY][pixelX] > 0) {
                    shield.grid[pixelY][pixelX]--;
                    laserAlive = false;
                    action.sounds.playShieldHitSound();
                    break;
                }
            }
        }

        if (laserAlive) remainingLasers.push(laser);
      }

      if (newAliens.length === 0) {
        return { ...newState, gameStatus: 'level-up', aliens: newAliens, lasers: remainingLasers, shields, score, shotsHit };
      }
      if (newAliens.some(a => a.y + C.ALIEN_HEIGHT >= C.SHIELD_Y_POSITION + C.SHIELD_HEIGHT)) {
        return { ...newState, gameStatus: 'game-over', aliens: newAliens, lasers: remainingLasers, shields, score, shotsHit };
      }

      return { ...newState, aliens: newAliens, alienDirection, lasers: remainingLasers, shields, score, shotsHit };
    case 'MOVE_PLAYER':
      return { ...state, player: { ...state.player, x: Math.max(0, Math.min(C.BOARD_WIDTH - C.PLAYER_WIDTH, state.player.x + action.dx)) } };
    case 'SHOOT':
      if (state.lasers.filter(l => l.type === 'player').length < C.MAX_PLAYER_LASERS) {
        action.sounds.playPlayerShootSound();
        return {
          ...state,
          lasers: [...state.lasers, { x: state.player.x + C.PLAYER_WIDTH / 2, y: C.PLAYER_Y_POSITION, type: 'player' }],
          shotsFired: state.shotsFired + 1
        };
      }
      return state;
    default:
      return state;
  }
}

export default function GameBoard({ onScoreChange, onLifeChange, onGameOver, onPauseToggle, onLevelUp, isPaused, settings, level, lives }: GameProps) {
  const [state, dispatch] = useReducer(gameReducer, createInitialState(level));
  const keysPressed = useRef<Record<string, boolean>>({});
  const sounds = useGameSounds();

  useEffect(() => {
    onScoreChange(state.score);
  }, [state.score, onScoreChange]);

  useEffect(() => {
    dispatch({ type: 'RESET_LEVEL', level, settings, sounds });
  }, [level, settings]);

  useEffect(() => {
    if (isPaused) return;

    const timeoutId = setTimeout(() => {
        if (state.gameStatus === 'playing') return;

        switch (state.gameStatus) {
            case 'level-up': {
                const accuracy = state.shotsFired > 0 ? state.shotsHit / state.shotsFired : 0;
                onLevelUp(level, lives, 0, accuracy);
                break;
            }
            case 'game-over': {
                onGameOver(state.score);
                break;
            }
            case 'life-lost': {
                onLifeChange(lives - 1);
                if (lives - 1 <= 0) {
                    onGameOver(state.score);
                } else {
                     dispatch({ type: 'RESET_PLAYER', level, settings, sounds });
                }
                break;
            }
        }
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [state.gameStatus, onLevelUp, onGameOver, onLifeChange, isPaused, level, lives, state.score, state.shotsFired, state.shotsHit, settings, sounds]);


  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    keysPressed.current[e.key] = true;
    if (e.key === ' ') {
      e.preventDefault();
      dispatch({ type: 'SHOOT', sounds, settings, level });
    }
    if (e.key === 'Escape' || e.key === 'p') {
      onPauseToggle(!isPaused);
    }
  }, [isPaused, onPauseToggle, sounds, level, settings]);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    keysPressed.current[e.key] = false;
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  useEffect(() => {
    if (isPaused) return;

    let animationFrameId: number;
    const gameLoop = () => {
      if (keysPressed.current['ArrowLeft']) {
        dispatch({ type: 'MOVE_PLAYER', dx: -C.PLAYER_SPEED });
      }
      if (keysPressed.current['ArrowRight']) {
        dispatch({ type: 'MOVE_PLAYER', dx: C.PLAYER_SPEED });
      }

      dispatch({ type: 'TICK', settings, lives, level, sounds });

      animationFrameId = requestAnimationFrame(gameLoop);
    };

    animationFrameId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPaused, settings, lives, level, sounds]);


  return (
    <div className="w-full h-full absolute inset-0 z-10" style={{ width: C.BOARD_WIDTH, height: C.BOARD_HEIGHT, margin: 'auto' }}>
      {/* Player */}
      <div style={{ position: 'absolute', left: state.player.x, top: C.PLAYER_Y_POSITION, width: C.PLAYER_WIDTH, height: C.PLAYER_HEIGHT, opacity: state.isPlayerHit ? 0.5 : 1, transition: 'opacity 0.1s' }}>
        <PlayerIcon className="w-full h-full text-primary" />
      </div>

      {/* Aliens */}
      {state.aliens.map((alien, i) => (
        <div key={i} style={{ position: 'absolute', left: alien.x, top: alien.y, width: C.ALIEN_WIDTH, height: C.ALIEN_HEIGHT }}>
          <AlienIcon type={alien.type} className="w-full h-full text-accent" />
        </div>
      ))}
      
      {/* Lasers */}
      {state.lasers.map((laser, i) => (
        <div key={i} style={{
          position: 'absolute',
          left: laser.x - C.LASER_WIDTH / 2,
          top: laser.y,
          width: C.LASER_WIDTH,
          height: C.LASER_HEIGHT,
          backgroundColor: laser.type === 'player' ? 'hsl(var(--primary))' : 'hsl(var(--accent))',
          boxShadow: `0 0 8px ${laser.type === 'player' ? 'hsl(var(--primary))' : 'hsl(var(--accent))'}`,
        }} />
      ))}

      {/* Shields */}
      {state.shields.map((shield, i) => (
          <div key={i} style={{ position: 'absolute', left: shield.x, top: shield.y, width: C.SHIELD_WIDTH, height: C.SHIELD_HEIGHT }}>
              {shield.grid.map((row, y) => row.map((health, x) => health > 0 && (
                  <ShieldBlock key={`${x}-${y}`} style={{
                      position: 'absolute',
                      left: x * C.SHIELD_PIXEL_SIZE,
                      top: y * C.SHIELD_PIXEL_SIZE,
                      width: C.SHIELD_PIXEL_SIZE,
                      height: C.SHIELD_PIXEL_SIZE,
                      opacity: health / C.SHIELD_PIXEL_HEALTH,
                  }} className="bg-accent/70" />
              )))}
          </div>
      ))}

      {/* Explosions */}
      {state.explosions.map((exp, i) => (
          <div key={i} className="text-destructive animate-ping" style={{
              position: 'absolute',
              left: exp.x + C.ALIEN_WIDTH / 4,
              top: exp.y + C.ALIEN_HEIGHT / 4,
              width: C.ALIEN_WIDTH / 2,
              height: C.ALIEN_HEIGHT / 2,
              borderRadius: '50%',
              background: 'hsl(var(--destructive))',
              boxShadow: '0 0 15px hsl(var(--destructive))',
          }} />
      ))}
    </div>
  );
}
