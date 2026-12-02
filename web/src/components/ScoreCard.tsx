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
  // Define any props you want to pass to the ScoreCard component here
  name: string;
  currentScore: number;
  deletePlayer: (name: string) => void;
};

export default function ScoreCard({ name, currentScore, deletePlayer }: ScoreCardProps) {
  const [bgColor] = useState<string>(useColorGenerator);

  const [score, setScore] = useState<number>(currentScore);

  const increaseNum = () => {
    setScore((currentScore) => currentScore + 1);
  }

  const decreaseNum = () => {
    setScore((currentScore) => currentScore - 1);
  }

  return (
    <>
      <div className="py-2">
        <Card
          style={{
            backgroundColor: `color-mix(in srgb, ${bgColor}, black 40%`,
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex space-x-2">
              <Buttons onClick={decreaseNum} label="-" bgColor="bg-red-500"/>
            </div>
            <div className="flex flex-col items-center text-center space-y-1">
              <input
                className="text-lg font-bold text-center text-slate-200"
                placeholder={name}
              ></input>
              <p className="text-3xl text-slate-100">{score}</p>
            </div>
            <div className="flex space-x-2">
              <Buttons onClick={increaseNum} label="+" bgColor="bg-green-500" />
            </div>
            <div className="flex space-x-2">
              <Buttons
                onClick={() => {deletePlayer(name)}}
                label={<Trash size={20} />}
                bgColor="bg-gray-500"
              />
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
