"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PauseScreen() {
  return (
    <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-30">
      <Card className="w-full max-w-sm border-primary/50 shadow-lg shadow-primary/30">
        <CardHeader>
          <CardTitle className="text-4xl font-headline text-primary text-center text-glow flicker">PAUSED</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
            <p className="text-muted-foreground">Press ESC or P to resume</p>
        </CardContent>
      </Card>
    </div>
  );
}
