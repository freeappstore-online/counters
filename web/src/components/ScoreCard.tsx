import {
  // App shell (start here)
  Shell,
  PageHeader,
  useToast,
  useDocumentTitle,
  useOnline,
  NavBar,
  ProfileMenu,
  ProfilePage,
  AccountSection,
  ToastProvider,
  ShellErrorBoundary,
  SkipLink,
  useRouteChangeEffects,
  routeUrl,
  routeHref,
  canFollowLink,
  profileReturnHref,
  useCurrentLocation,
  isLocalRoute,
  // Auth & identity
  Avatar,
  SignInButton,
  // Controls
  ThemeToggle,
  TextSizeToggle,
  // Friends
  AddFriendButton,
  FriendRequestBadge,
  FriendsList,
  // Voice
  VoiceButton,
  VoiceTextArea,
  // Feedback
  Spinner,
  Badge,
  ProgressBar,
  EmptyState,
  ErrorBoundary,
  // Data display
  Card,
  ListRow,
  Tabs,
  // Overlays
  Modal,
  ConfirmDialog,
  // Input
  SearchInput,
  // API keys
  KeyPrompt,
  // Info
  //   BuildInfo, StatusBar, Footer,
} from "@freeappstore/sdk/ui";
import { Trash } from "lucide-react";
import useColorGenerator from "./useColorGenerator";
import { useState } from "react";
import Buttons from "./Buttons";

type ScoreCardProps = {
  name: string;
  currentScore: number;
  deletePlayer: () => void;
  onChange: (name: string, score: number) => void;
};

export default function ScoreCard({
  name,
  currentScore,
  deletePlayer,
  onChange,
}: ScoreCardProps) {
  const [bgColor] = useState<string>(useColorGenerator);

  const increaseNum = () => {
    onChange(name, currentScore + 1);
  };

  const decreaseNum = () => {
    if (currentScore === 0) return;
    onChange(name, currentScore - 1);
  };

  return (
    <>
      <Card
        style={{
          backgroundColor: `color-mix(in srgb, ${bgColor}, black 40%`,
        }}
      >
        <div className="flex items-center justify-between gap-4">
          <input
            className="text-xl md:text-2xl font-bold w-40 text-slate-200 bg-slate-100/10 rounded-lg px-3 py-2 focus:outline-none focus:ring-2"
            value={name}
            onChange={(event) => onChange(event.target.value, currentScore)}
          />
          <p className="text-2xl md:text-3xl text-slate-100 select-none">{currentScore}</p>
          <div className="flex gap-4 select-none">
            <Buttons onClick={decreaseNum} label="-" fontSize="text-4xl" />
            <Buttons onClick={increaseNum} label="+" fontSize="text-4xl" />
          </div>
          <Buttons
            onClick={() => {
              deletePlayer();
            }}
            label={<Trash size={20} />}
            bgColor="text-white/60"
          />
        </div>
      </Card>
    </>
  );
}
