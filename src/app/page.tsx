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
const KEYBOARD_LAYOUT = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const GAME_DURATION = 30;

export default function Home() {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [targetKey, setTargetKey] = useState("");
  const [gameState, setGameState] = useState<GameState>("idle");
  const [lastPressedKey, setLastPressedKey] = useState<string | null>(null);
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
    setLastPressedKey(null);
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
      setLastPressedKey(keyPressed);

      if (ALPHABET.includes(keyPressed)) {
        if (keyPressed === targetKey) {
          setScore((prevScore) => prevScore + 1);
          setTargetKey(getRandomKey());
          setFeedback("correct");
        } else {
          setScore((prevScore) => prevScore - 1);
          setFeedback("incorrect");
        }
        setTimeout(() => {
          setFeedback(null);
          setLastPressedKey(null);
        }, 200);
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

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 font-body">
      <Card className="w-full max-w-2xl text-center shadow-2xl">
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
                  Score: <span className="font-bold text-accent">{score}</span>
                </div>
                <div className="font-semibold text-foreground">
                  Time: <span className="font-bold">{timeLeft}s</span>
                </div>
              </div>
              <div className="flex flex-col items-center gap-2">
                {KEYBOARD_LAYOUT.map((row, rowIndex) => (
                  <div key={rowIndex} className="flex gap-2">
                    {row.split("").map((key) => {
                      const isTarget = key === targetKey;
                      const isLastPressed = key === lastPressedKey;

                      const keyFeedbackClass =
                        isLastPressed && feedback === "correct"
                          ? "scale-110 bg-green-500/50 border-green-500"
                          : isLastPressed && feedback === "incorrect"
                          ? "animate-shake border-destructive"
                          : "";

                      return (
                        <div
                          key={key}
                          className={cn(
                            "flex h-12 w-12 items-center justify-center rounded-lg border-2 bg-card font-mono text-xl font-bold shadow-sm transition-all sm:h-14 sm:w-14 sm:text-2xl",
                            isTarget
                              ? "border-accent text-accent shadow-glow-accent animate-pulse"
                              : "border-border text-foreground",
                            keyFeedbackClass
                          )}
                        >
                          {key}
                        </div>
                      );
                    })}
                  </div>
                ))}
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
              <Button
                onClick={startGame}
                size="lg"
                className="w-full max-w-xs"
              >
                {gameState === "gameOver" ? (
                  <RotateCw className="mr-2" />
                ) : null}
                {gameState === "gameOver" ? "Play Again" : "Start Game"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      <footer className="mt-8 text-center text-sm text-muted-foreground">
        <p>Use your keyboard to play. Press the letter keys (A-Z) to score.</p>
      </footer>
    </main>
  );
}
