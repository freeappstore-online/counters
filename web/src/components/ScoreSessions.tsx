import { Card } from "@freeappstore/sdk/ui";
import { Archive, ArrowLeft, Plus, Trash2 } from "lucide-react";
import Buttons from "./Buttons";

export type ScorePlayer = { id: number; name: string; score: number };

export type ScoreSession = {
  id: string;
  title: string;
  typeName: string;
  players: ScorePlayer[];
  createdAt: number;
  updatedAt: number;
};

type ScoreSessionsProps = {
  sessions: ScoreSession[];
  history: ScoreSession[];
  onCreate: () => void;
  onSelect: (session: ScoreSession) => void;
  onDelete: (session: ScoreSession) => void;
  onBack?: () => void;
};

function SessionCard({
  session,
  archived = false,
  onSelect,
  onDelete,
}: {
  session: ScoreSession;
  archived?: boolean;
  onSelect?: () => void;
  onDelete?: () => void;
}) {
  return (
    <Card className="bg-slate-800 cusors-pointer hover:bg-slate-700 transition-all duration-200 ease-in-out">
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          className="min-w-0 flex-1 text-left cursor-pointer"
          onClick={onSelect}
          disabled={archived}
        >
          <p className="truncate text-xl font-bold">{session.title || "Untitled game / session"}</p>
          <p className="mt-1 text-sm text-slate-300">
            {session.typeName || "Score"} · {session.players.length} {session.players.length === 1 ? "player" : "players"}
          </p>
          <p className="mt-3 text-sm text-slate-400">
            {session.players.slice(0, 3).map((player) => `${player.name}: ${player.score}`).join(" · ") || "No scores yet"}
            {session.players.length > 3 ? ` · +${session.players.length - 3} more` : ""}
          </p>
          {archived && <p className="mt-2 text-xs text-amber-300">Removed game / session · history preserved</p>}
        </button>
        {onDelete && (
          <button
            type="button"
            className="rounded p-2 text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label={`Remove ${session.title || "untitled game"}`}
            title="Remove game (history is kept)"
            onClick={onDelete}
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>
    </Card>
  );
}

export default function ScoreSessions({
  sessions,
  history,
  onCreate,
  onSelect,
  onDelete,
  onBack,
}: ScoreSessionsProps) {
  return (
    <section className="flex flex-col gap-5">
      {onBack && (
        <button type="button" className="flex w-fit items-center gap-2 text-slate-300 hover:text-white" onClick={onBack}>
          <ArrowLeft size={18} /> All games
        </button>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg font-semibold">Games / Sessions</p>
        <Buttons onClick={onCreate} label={<span className="flex items-center gap-2"><Plus size={18} /> New game / session</span>} bgColor="bg-blue-500" />
      </div>
      {sessions.length ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {sessions.map((session) => (
            <SessionCard key={session.id} session={session} onSelect={() => onSelect(session)} onDelete={() => onDelete(session)} />
          ))}
        </div>
      ) : (
        <p className="italic text-slate-300">No games yet. Create one to start keeping score.</p>
      )}
      {history.length > 0 && (
        <details className="mt-2">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-slate-300">
            <Archive size={17} /> Removed games ({history.length})
          </summary>
          <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {history.map((session) => <SessionCard key={session.id} session={session} archived />)}
          </div>
        </details>
      )}
    </section>
  );
}
