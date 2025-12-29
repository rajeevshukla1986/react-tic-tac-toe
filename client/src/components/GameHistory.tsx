import { useGames } from "@/hooks/use-games";
import { format } from "date-fns";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trophy, Clock, Divide, X, Circle } from "lucide-react";

export function GameHistory() {
  const { data: games, isLoading } = useGames();

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground animate-pulse">Loading history...</div>;
  }

  if (!games || games.length === 0) {
    return (
      <div className="p-8 text-center flex flex-col items-center text-muted-foreground">
        <Clock className="w-12 h-12 mb-3 opacity-20" />
        <p>No games played yet.</p>
      </div>
    );
  }

  // Sort by date descending
  const sortedGames = [...games].sort((a, b) => 
    new Date(b.playedAt || 0).getTime() - new Date(a.playedAt || 0).getTime()
  );

  return (
    <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden h-full flex flex-col">
      <div className="p-4 border-b border-border/50 bg-muted/30">
        <h3 className="font-display text-xl font-bold flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          Match History
        </h3>
      </div>
      
      <ScrollArea className="flex-1 w-full p-4 h-[300px] lg:h-auto">
        <div className="space-y-3">
          {sortedGames.map((game) => (
            <div 
              key={game.id} 
              className="flex items-center justify-between p-3 rounded-xl bg-background border border-border/50 hover:border-primary/30 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center
                  ${game.winner === 'X' ? 'bg-primary/10 text-primary' : 
                    game.winner === 'O' ? 'bg-secondary/10 text-secondary' : 
                    'bg-gray-100 text-gray-500'}
                `}>
                  {game.winner === 'X' && <X className="w-5 h-5" />}
                  {game.winner === 'O' && <Circle className="w-5 h-5" />}
                  {game.winner === 'Draw' && <Divide className="w-5 h-5" />}
                </div>
                <div>
                  <p className="font-bold text-sm">
                    {game.winner === 'Draw' ? 'Draw' : `${game.winner} Won`}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {game.playedAt ? format(new Date(game.playedAt), 'MMM d, h:mm a') : 'Just now'}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
