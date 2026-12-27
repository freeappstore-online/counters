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
import AddScoreModal from "./AddScoreModal";
import Inputs from "./Inputs";
import type { Sport } from "../constant/GameScorePresets";

type ScoreCardProps = {
  name: string;
  currentScore: number;
  deletePlayer: () => void;
  onChange: (name: string, score: number) => void;
  sport: Sport;
  canDelete: boolean;
};

export default function ScoreCard({
  name,
  currentScore,
  deletePlayer,
  onChange,
  sport,
  canDelete,
}: ScoreCardProps) {
  const [bgColor] = useState<string>(useColorGenerator);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const [scoreDirection, setScoreDirection] = useState<"add" | "subtract">(
    "add",
  );

  const openScoreModal = (direction: "add" | "subtract") => {
    setScoreDirection(direction);
    setIsModalOpen(true);
  };

  const applyScoreChange = (amount: number) => {
    const nextScore =
      currentScore + (scoreDirection === "add" ? amount : -amount);
    onChange(name, Math.max(0, nextScore));
  };

  return (
    <>
      <Card
        style={{
          backgroundColor: `color-mix(in srgb, ${bgColor}, black 40%`,
        }}
      >
        <div className="flex md:flex-row items-center justify-between gap-4">
          <div className="w-full flex items-center justify-between gap-2">
            <Inputs
              width="w-25 md:w-40"
              fontWeight="font-bold"
              fontSize="text-base md:text-2xl"
              customStyle="text-white border-0 bg-slate-100/10"
              value={name}
              onChange={(event) => onChange(event.target.value, currentScore)}
            />
            <p className="text-3xl text-slate-100 font-bold text-shadow-lg select-none md:pr-4">
              {currentScore}
            </p>
          </div>
          <div className="w-full flex items-center justify-between gap-2">
            <div className="flex font-bold gap-4 bg-slate-100/20 rounded-full">
              <Buttons
                onClick={() => openScoreModal("add")}
                label="+"
                fontSize="text-xl md:text-4xl"
                variable="transparent"
                customClassName="text-white"
              />
              <Buttons
                onClick={() => openScoreModal("subtract")}
                label="-"
                fontSize="txt-xl md:text-4xl"
                variable="transparent"
                customClassName="text-white"
              />
            </div>
            <Buttons
              variable="transparent"
              customClassName="text-white"
              onClick={() => {
                deletePlayer();
              }}
              label={<Trash size={20} />}
              disabled={!canDelete}
            />
          </div>
        </div>
        <AddScoreModal
          open={isModalOpen}
          direction={scoreDirection}
          onClose={() => setIsModalOpen(false)}
          onSelect={applyScoreChange}
          sport={sport}
        />
      </Card>
    </>
  );
}
