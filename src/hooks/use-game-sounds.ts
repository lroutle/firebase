"use client";

import { useCallback, useRef } from 'react';
import * as Tone from 'tone';

export function useGameSounds() {
  const isInitialized = useRef(false);

  const synths = useRef({
    playerShoot: null as Tone.Synth | null,
    alienShoot: null as Tone.Synth | null,
    explosion: null as Tone.NoiseSynth | null,
    playerExplosion: null as Tone.NoiseSynth | null,
    shieldHit: null as Tone.MembraneSynth | null,
    start: null as Tone.Synth | null,
    music: null as Tone.Loop | null,
    musicSynth: null as Tone.PolySynth | null,
  });

  const init = useCallback(() => {
    if (isInitialized.current || typeof window === 'undefined') return;

    Tone.start();

    synths.current.playerShoot = new Tone.Synth({
      oscillator: { type: 'square' },
      envelope: { attack: 0.01, decay: 0.1, sustain: 0, release: 0.1 },
    }).toDestination();

    synths.current.alienShoot = new Tone.Synth({
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.01, decay: 0.2, sustain: 0, release: 0.2 },
    }).toDestination();

    synths.current.explosion = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.005, decay: 0.1, sustain: 0 },
    }).toDestination();
    
    synths.current.playerExplosion = new Tone.NoiseSynth({
        noise: { type: 'pink' },
        envelope: { attack: 0.01, decay: 0.5, sustain: 0 },
    }).toDestination();

    synths.current.shieldHit = new Tone.MembraneSynth({
        pitchDecay: 0.01,
        octaves: 2,
        envelope: { attack: 0.001, decay: 0.2, sustain: 0.01, release: 0.01 },
    }).toDestination();

    synths.current.start = new Tone.Synth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.02, decay: 0.5, sustain: 0.1, release: 1 },
    }).toDestination();

    const musicSynth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: "triangle8" },
        envelope: { attack: 0.005, decay: 0.1, sustain: 0.3, release: 1 },
    }).toDestination();
    synths.current.musicSynth = musicSynth;
    
    const bassLine = ["C2", "G1", "A1", "F1"];
    let step = 0;
    synths.current.music = new Tone.Loop(time => {
        musicSynth.triggerAttackRelease(bassLine[step % bassLine.length], "8n", time);
        step++;
    }, "4n");

    isInitialized.current = true;
  }, []);

  const playPlayerShootSound = useCallback(() => synths.current.playerShoot?.triggerAttackRelease('C5', '16n'), []);
  const playAlienShootSound = useCallback(() => synths.current.alienShoot?.triggerAttackRelease('G3', '16n'), []);
  const playExplosionSound = useCallback(() => synths.current.explosion?.triggerAttackRelease('8n'), []);
  const playPlayerExplosionSound = useCallback(() => synths.current.playerExplosion?.triggerAttackRelease('2n'), []);
  const playShieldHitSound = useCallback(() => synths.current.shieldHit?.triggerAttackRelease('C2', '8n'), []);
  const playStartSound = useCallback(() => {
    const now = Tone.now();
    synths.current.start?.triggerAttackRelease('C4', '8n', now);
    synths.current.start?.triggerAttackRelease('G4', '8n', now + 0.2);
    synths.current.start?.triggerAttackRelease('C5', '4n', now + 0.4);
  }, []);

  const playMusic = useCallback(() => {
    if (Tone.Transport.state !== 'started') {
        Tone.Transport.start();
    }
    synths.current.music?.start(0);
  }, []);

  const stopMusic = useCallback(() => {
    synths.current.music?.stop(0);
    Tone.Transport.stop();
  }, []);

  return { init, playPlayerShootSound, playAlienShootSound, playExplosionSound, playPlayerExplosionSound, playShieldHitSound, playStartSound, playMusic, stopMusic };
}
