"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface GameOverScreenProps {
  score: number;
  onRestart: () => void;
}

export default function GameOverScreen({ score, onRestart }: GameOverScreenProps) {
  return (
    <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-30">
      <Card className="w-full max-w-sm border-primary shadow-lg shadow-primary/30">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-headline text-destructive text-glow">GAME OVER</CardTitle>
          <CardDescription className="text-lg">Your final score is</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-6">
          <p className="text-6xl font-headline text-primary font-bold text-glow">{score}</p>
          <Button onClick={onRestart} className="font-headline text-xl" size="lg">
            RESTART
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
