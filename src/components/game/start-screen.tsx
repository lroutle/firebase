"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface StartScreenProps {
  onStart: () => void;
  highScore: number;
}

export default function StartScreen({ onStart, highScore }: StartScreenProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center z-10">
      <Card className="w-full max-w-md text-center bg-card/80 backdrop-blur-sm border-primary/30">
        <CardHeader>
          <CardTitle className="font-headline text-2xl text-primary text-glow">HIGH SCORE</CardTitle>
          <CardDescription className="font-headline text-4xl font-bold text-glow">{highScore}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <Button onClick={onStart} className="w-full font-headline text-2xl flicker" size="lg">
              START GAME
            </Button>
            <div className="text-muted-foreground text-sm space-y-2">
                <p><span className="text-primary font-bold">CONTROLS:</span></p>
                <p>ARROW KEYS to Move</p>
                <p>SPACEBAR to Shoot</p>
                <p>P or ESC to Pause</p>
            </div>
        </CardContent>
        <CardFooter/>
      </Card>
    </div>
  );
}
