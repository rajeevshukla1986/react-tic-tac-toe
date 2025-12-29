import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GameBoard } from "@/components/GameBoard";
import { GameHistory } from "@/components/GameHistory";
import { useCreateGame } from "@/hooks/use-games";
import { Button } from "@/components/ui/button";
import { X, Circle, RotateCcw, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Player = "X" | "O";

export default function Home() {
  const [squares, setSquares] = useState<(string | null)[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [winner, setWinner] = useState<Player | "Draw" | null>(null);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [isComputerThinking, setIsComputerThinking] = useState(false);
  
  const createGame = useCreateGame();
  const { toast } = useToast();

  const calculateWinner = (currentSquares: (string | null)[]) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];

    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (currentSquares[a] && currentSquares[a] === currentSquares[b] && currentSquares[a] === currentSquares[c]) {
        return { winner: currentSquares[a] as Player, line: lines[i] };
      }
    }
    return null;
  };

  const getAvailableMoves = (currentSquares: (string | null)[]) => {
    return currentSquares
      .map((_, index) => (currentSquares[index] === null ? index : null))
      .filter((index) => index !== null) as number[];
  };

  const evaluateBoard = (currentSquares: (string | null)[]): number => {
    const winResult = calculateWinner(currentSquares);
    if (winResult?.winner === "X") return 10;
    if (winResult?.winner === "O") return -10;
    return 0;
  };

  const minimax = (currentSquares: (string | null)[], depth: number, isMaximizing: boolean): number => {
    const score = evaluateBoard(currentSquares);
    
    if (score === 10 || score === -10) return score - depth;
    const moves = getAvailableMoves(currentSquares);
    if (moves.length === 0) return 0;

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i of moves) {
        const newSquares = currentSquares.slice();
        newSquares[i] = "X";
        bestScore = Math.max(bestScore, minimax(newSquares, depth + 1, false));
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i of moves) {
        const newSquares = currentSquares.slice();
        newSquares[i] = "O";
        bestScore = Math.min(bestScore, minimax(newSquares, depth + 1, true));
      }
      return bestScore;
    }
  };

  const getComputerMove = (currentSquares: (string | null)[]): number => {
    const moves = getAvailableMoves(currentSquares);
    if (moves.length === 0) return -1;
    return moves[0]; // Simplest approach: pick first available move
  };

  const saveGameResult = (result: string) => {
    createGame.mutate(
      { winner: result },
      {
        onSuccess: () => {
          if (result === "Draw") {
            toast({ title: "It's a Draw!", description: "Well played both sides." });
          } else {
            toast({ 
              title: `Player ${result} Wins!`, 
              description: "The result has been recorded.",
              className: result === "X" ? "border-l-4 border-l-primary" : "border-l-4 border-l-secondary"
            });
          }
        },
        onError: () => {
          toast({ variant: "destructive", title: "Error", description: "Could not save game result." });
        }
      }
    );
  };

  const handleSquareClick = (i: number) => {
    if (squares[i] || winner) return;

    const nextSquares = squares.slice();
    nextSquares[i] = "O";
    setSquares(nextSquares);

    const winResult = calculateWinner(nextSquares);
    if (winResult) {
      setWinner(winResult.winner);
      setWinningLine(winResult.line);
      saveGameResult(winResult.winner);
    } else if (!nextSquares.includes(null)) {
      setWinner("Draw");
      saveGameResult("Draw");
    } else {
      setIsXNext(true);
    }
  };

  // Computer move logic
  useEffect(() => {
    if (!isXNext || winner) return;

    setIsComputerThinking(true);
    
    const timer = setTimeout(() => {
      setSquares((currentSquares) => {
        const moveIndex = getComputerMove(currentSquares);
        if (moveIndex === -1) {
          setIsComputerThinking(false);
          return currentSquares;
        }

        const nextSquares = currentSquares.slice();
        nextSquares[moveIndex] = "X";

        const winResult = calculateWinner(nextSquares);
        if (winResult) {
          setWinner(winResult.winner);
          setWinningLine(winResult.line);
          saveGameResult(winResult.winner);
        } else if (!nextSquares.includes(null)) {
          setWinner("Draw");
          saveGameResult("Draw");
        } else {
          setIsXNext(false);
        }
        setIsComputerThinking(false);
        return nextSquares;
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, [isXNext, winner]);

  const resetGame = () => {
    setSquares(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
    setWinningLine(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_350px] gap-8 h-full">
        
        {/* Main Game Section */}
        <div className="flex flex-col items-center justify-center min-h-[600px] space-y-8">
          
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-center space-y-2"
          >
            <h1 className="text-5xl md:text-7xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary pb-2">
              Tic Tac Toe
            </h1>
            <p className="text-muted-foreground font-medium text-lg">
              Classic game, modern style
            </p>
          </motion.div>

          <AnimatePresence mode="wait">
            {winner ? (
              <motion.div 
                key="winner"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="flex flex-col items-center gap-4 py-4"
              >
                <div className="text-3xl font-bold flex items-center gap-3">
                  {winner === "Draw" ? (
                    <span className="text-gray-600">It's a Draw!</span>
                  ) : (
                    <>
                      <span className={winner === "X" ? "text-primary" : "text-secondary"}>
                        {winner === "X" ? "Computer" : "You"}
                      </span>
                      <span>Wins!</span>
                    </>
                  )}
                </div>
                <Button 
                  size="lg" 
                  onClick={resetGame}
                  className="rounded-full px-8 text-lg font-bold shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
                >
                  <RotateCcw className="w-5 h-5 mr-2" />
                  Play Again
                </Button>
              </motion.div>
            ) : (
              <motion.div 
                key="turn"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={`flex items-center gap-3 px-6 py-3 rounded-full shadow-md border-2 ${
                  isComputerThinking
                    ? "bg-gradient-to-r from-primary/10 to-primary/5 border-primary/40"
                    : "bg-white border-secondary/40"
                }`}
              >
                {isComputerThinking ? (
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="flex items-center gap-2 font-bold text-lg text-primary"
                  >
                    <Zap className="w-6 h-6" />
                    <span>Computer is Moving</span>
                  </motion.div>
                ) : (
                  <span className="flex items-center gap-2 font-bold text-lg text-secondary">
                    <Circle className="w-6 h-6" />
                    <span>Your Turn</span>
                  </span>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <GameBoard 
            squares={squares}
            winningLine={winningLine}
            onSquareClick={handleSquareClick}
            disabled={!!winner || isXNext || isComputerThinking}
          />
        </div>

        {/* Sidebar / History Section */}
        <div className="h-full max-h-[600px] lg:h-auto">
          <GameHistory />
        </div>
      </div>
    </div>
  );
}
