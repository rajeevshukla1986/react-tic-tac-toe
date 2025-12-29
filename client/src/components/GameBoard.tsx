import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface GameBoardProps {
  squares: (string | null)[];
  winningLine: number[] | null;
  onSquareClick: (index: number) => void;
  disabled: boolean;
}

export function GameBoard({ squares, winningLine, onSquareClick, disabled }: GameBoardProps) {
  return (
    <div className="board-grid aspect-square w-full max-w-[400px] mx-auto p-4 bg-white/50 backdrop-blur-sm rounded-3xl shadow-xl border-4 border-dotted border-primary/40">
      {squares.map((square, i) => {
        const isWinningSquare = winningLine?.includes(i);
        const isFilled = square !== null;

        return (
          <motion.button
            key={i}
            whileHover={!disabled && !isFilled ? { scale: 1.05, backgroundColor: "rgba(255,255,255,0.8)" } : {}}
            whileTap={!disabled && !isFilled ? { scale: 0.95 } : {}}
            onClick={() => onSquareClick(i)}
            disabled={disabled || isFilled}
            className={cn(
              "relative w-full h-full rounded-2xl flex items-center justify-center text-5xl sm:text-7xl font-display transition-colors duration-300",
              "bg-white/80 shadow-sm border-2 border-dotted border-primary/30",
              !isFilled && !disabled && "cursor-pointer hover:border-primary/50",
              isWinningSquare && "bg-green-100 border-green-400 shadow-green-200 shadow-lg z-10",
              disabled && !isWinningSquare && "opacity-90 cursor-default"
            )}
          >
            {square && (
              <motion.span
                initial={{ scale: 0.5, opacity: 0, rotate: -45 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={cn(
                  "chalk-text drop-shadow-md",
                  square === "X" ? "text-primary" : "text-secondary"
                )}
              >
                {square}
              </motion.span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
