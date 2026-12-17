import Buttons from "./Buttons";
import Inputs from "./Inputs";
import ScoreCard from "./ScoreCard";
import type { ScorePlayer, ScoreSession } from "./ScoreSessions";

type CurrentScoreSessionProps = {
  selectedSession: ScoreSession;
  onUpdate: (update: (session: ScoreSession) => ScoreSession) => void;
};

export default function CurrentScoreSession({
  selectedSession,
  onUpdate,
}: CurrentScoreSessionProps) {
  const addPlayer = () => {
    onUpdate((session) => ({
      ...session,
      players: [
        ...session.players,
        {
          id: Date.now() + Math.random(),
          name: `Player ${session.players.length + 1}`,
          score: 0,
        },
      ],
    }));
  };

  const deletePlayer = (playerToDelete: ScorePlayer) => {
    if (!window.confirm(`Are you sure you want to delete ${playerToDelete.name}?`)) return;
    onUpdate((session) => ({
      ...session,
      players: session.players.filter((player) => player.id !== playerToDelete.id),
    }));
  };

  const updatePlayer = (updatedPlayer: ScorePlayer) => {
    onUpdate((session) => ({
      ...session,
      players: session.players.map((player) =>
        player.id === updatedPlayer.id ? updatedPlayer : player,
      ),
    }));
  };

  return (
    <div className="flex flex-col gap-4">
      <Inputs
        label="Title"
        value={selectedSession.title}
        onChange={(event) =>
          onUpdate((session) => ({ ...session, title: event.target.value }))
        }
      />
      <Buttons onClick={addPlayer} label="Add Player / Item" variable="primary" />
      <p className="py-2 font-bold uppercase">Current Players / Items:</p>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {selectedSession.players.length > 0 ? (
          selectedSession.players.map((player) => (
            <ScoreCard
              key={player.id}
              name={player.name}
              currentScore={player.score}
              deletePlayer={() => deletePlayer(player)}
              onChange={(name, score) => updatePlayer({ ...player, name, score })}
            />
          ))
        ) : (
          <p className="italic text-slate-100">
            No players / items added yet. Add Player / Item to continue
          </p>
        )}
      </div>
    </div>
  );
}
