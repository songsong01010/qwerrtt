"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";

type GameState = "idle" | "playing" | "gameOver";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const GAME_DURATION = 30;

export default function Home() {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [targetKey, setTargetKey] = useState("");
  const [gameState, setGameState] = useState<GameState>("idle");
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(
    null
  );

  const getRandomKey = useCallback(() => {
    return ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }, []);

  const startGame = useCallback(() => {
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setTargetKey(getRandomKey());
    setGameState("playing");
    setFeedback(null);
  }, [getRandomKey]);

  useEffect(() => {
    if (gameState !== "playing" || timeLeft <= 0) return;

    const timerId = setInterval(() => {
      setTimeLeft((prevTime) => prevTime - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [gameState, timeLeft]);

  useEffect(() => {
    if (timeLeft === 0 && gameState === "playing") {
      setGameState("gameOver");
    }
  }, [timeLeft, gameState]);

  const handleKeyPress = useCallback(
    (event: KeyboardEvent) => {
      if (gameState !== "playing") return;

      const keyPressed = event.key.toUpperCase();

      if (ALPHABET.includes(keyPressed)) {
        if (keyPressed === targetKey) {
          setScore((prevScore) => prevScore + 1);
          setTargetKey(getRandomKey());
          setFeedback("correct");
        } else {
          setFeedback("incorrect");
        }
        setTimeout(() => setFeedback(null), 200);
      }
    },
    [gameState, targetKey, getRandomKey]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyPress);
    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, [handleKeyPress]);

  const keyFeedbackClass =
    feedback === "correct"
      ? "scale-110"
      : feedback === "incorrect"
      ? "animate-shake border-destructive"
      : "";

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 font-body">
      <Card className="w-full max-w-lg text-center shadow-2xl">
        <CardHeader>
          <CardTitle className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Keystroke Scorer
          </CardTitle>
          {gameState !== "playing" && (
            <CardDescription>
              Press the glowing key to score points before time runs out!
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center p-6 sm:p-8">
          {gameState === "playing" ? (
            <div className="flex w-full flex-col items-center">
              <div className="mb-8 flex w-full justify-between text-xl sm:text-2xl">
                <div className="font-semibold text-foreground">
                  Score:{" "}
                  <span className="font-bold text-accent">{score}</span>
                </div>
                <div className="font-semibold text-foreground">
                  Time: <span className="font-bold">{timeLeft}s</span>
                </div>
              </div>
              <p className="mb-4 text-muted-foreground">Press the glowing key</p>
              <div
                className={cn(
                  "flex h-32 w-32 items-center justify-center rounded-2xl border-2 border-transparent bg-card shadow-lg transition-transform duration-150 sm:h-40 sm:w-40",
                  "font-headline text-7xl font-extrabold text-primary animate-pulse shadow-glow-accent sm:text-8xl",
                  keyFeedbackClass
                )}
              >
                {targetKey}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-6">
              <h2 className="text-4xl font-bold">
                {gameState === "gameOver" ? "Game Over!" : "Ready to Play?"}
              </h2>
              {gameState === "gameOver" && (
                <div className="flex flex-col">
                  <span className="text-muted-foreground">Final Score</span>
                  <p className="text-6xl font-bold text-accent">{score}</p>
                </div>
              )}
              <Button onClick={startGame} size="lg" className="w-full max-w-xs">
                {gameState === "gameOver" ? <RotateCw className="mr-2" /> : null}
                {gameState === "gameOver" ? "Play Again" : "Start Game"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      <footer className="mt-8 text-center text-sm text-muted-foreground">
        <p>Press the letter keys (A-Z) to play.</p>
      </footer>
    </main>
  );
}
