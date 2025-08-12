"use client";

import { PlayerIcon } from "@/components/game/icons";

interface ScoreboardProps {
  score: number;
  highScore: number;
  level: number;
  lives: number;
}

export default function Scoreboard({ score, highScore, level, lives }: ScoreboardProps) {
  return (
    <div className="absolute top-0 left-0 right-0 p-4 z-20 w-full max-w-4xl mx-auto flex justify-between items-center font-headline text-lg md:text-xl">
      <div className="flex flex-col items-start">
        <span className="text-muted-foreground text-sm">SCORE</span>
        <span className="text-primary text-glow">{score.toString().padStart(5, '0')}</span>
      </div>
      <div className="flex flex-col items-center">
        <span className="text-muted-foreground text-sm">HIGH SCORE</span>
        <span className="text-primary text-glow">{highScore.toString().padStart(5, '0')}</span>
      </div>
      <div className="flex flex-col items-center">
        <span className="text-muted-foreground text-sm">LEVEL</span>
        <span className="text-primary text-glow">{level}</span>
      </div>
      <div className="flex flex-col items-end">
        <span className="text-muted-foreground text-sm">LIVES</span>
        <div className="flex items-center gap-2 h-6">
          {Array.from({ length: lives }).map((_, i) => (
            <PlayerIcon key={i} className="w-6 h-4 text-primary" />
          ))}
        </div>
      </div>
    </div>
  );
}
