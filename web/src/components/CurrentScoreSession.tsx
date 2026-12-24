import Buttons from "./Buttons";
import Inputs from "./Inputs";
import ScoreCard from "./ScoreCard";
import type { ScorePlayer, ScoreSession } from "./ScoreSessions";
import { useEffect } from "react";
import type { Sport } from "../constant/GameScorePresets";
import { RANDOM_NAMES } from "../constant/RandomNames";
import { Dices } from "lucide-react";

type CurrentScoreSessionProps = {
  selectedSession: ScoreSession;
  onUpdate: (update: (session: ScoreSession) => ScoreSession) => void;
};

export default function CurrentScoreSession({
  selectedSession,
  onUpdate,
}: CurrentScoreSessionProps) {
  useEffect(() => {
    if (selectedSession.players.length) return;
    onUpdate((session) => session.players.length ? session : ({
      ...session,
      players: [{ id: Date.now(), name: "Player 1", score: 0 }],
    }));
  }, [selectedSession.id, selectedSession.players.length, onUpdate]);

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
    if (selectedSession.players.length <= 1) return;
    if (!window.confirm(`Are you sure you want to delete ${playerToDelete.name}?`)) return;
    onUpdate((session) => ({
      ...session,
      players: session.players.filter((player) => player.id !== playerToDelete.id),
    }));
  };

  const randomizeNames = () => {
    onUpdate((session) => {
      const availableNames = [...RANDOM_NAMES];
      return {
        ...session,
        players: session.players.map((player) => {
          if (!availableNames.length) return player;
          const index = Math.floor(Math.random() * availableNames.length);
          const [name] = availableNames.splice(index, 1);
          return { ...player, name };
        }),
      };
    });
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Inputs
          label="Title"
          value={selectedSession.title}
          onChange={(event) =>
            onUpdate((session) => ({ ...session, title: event.target.value }))
          }
        />
        <label className="flex flex-col gap-2 text-sm font-medium">
          Score preset
          <select
            value={selectedSession.sport ?? "general"}
            onChange={(event) =>
              onUpdate((session) => ({ ...session, sport: event.target.value as Sport }))
            }
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-base dark:border-slate-600 dark:bg-slate-800"
          >
            <option value="general">General (+1, +2, +5, +10)</option>
            <option value="basketball">Basketball (+1, +2, +3)</option>
            <option value="tennis">Tennis (+1)</option>
          </select>
        </label>
      </div>
      <div className="flex flex-wrap gap-3">
        <Buttons onClick={addPlayer} label="Add Player / Item" variable="primary" />
        <Buttons onClick={randomizeNames} label={<span className="flex items-center gap-2"><Dices size={18} /> Random Names</span>} variable="secondary" disabled={!selectedSession.players.length} />
      </div>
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
              sport={selectedSession.sport ?? "general"}
              canDelete={selectedSession.players.length > 1}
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
