"use client";

import type { useCheck } from "@/hooks/useCheck";
import type { ServiceStatus } from "@/hooks/useStatus";
import type { Contact } from "@/lib/storage";
import { ProblemView, WorkingView } from "./FlowViews";
import { HomeView } from "./HomeView";
import { ResultCard } from "./ResultCard";

interface FlowRouterProps {
  check: ReturnType<typeof useCheck>;
  status: ServiceStatus;
  online: boolean;
  typing: boolean;
  onTyping: (typing: boolean) => void;
  contacts: Contact[];
  userName: string;
  /** Result card is rendered inside another page rather than full-screen. */
  inline?: boolean;
}

/** Renders the right screen for the current phase of a check. Shared by Home, /demo and /embed. */
export function FlowRouter({ check, status, online, typing, onTyping, contacts, userName, inline = false }: FlowRouterProps) {
  const { phase } = check;

  if (phase.kind === "working") return <WorkingView phase={phase} onRedo={check.reset} />;
  if (phase.kind === "problem") {
    return (
      <ProblemView
        problem={phase.problem}
        transcript={phase.transcript}
        serverTts={status.tts}
        onRetry={() => {
          onTyping(false);
          check.reset();
        }}
        onType={() => {
          onTyping(true);
          check.reset();
        }}
      />
    );
  }
  if (phase.kind === "result") {
    return (
      <ResultCard
        result={phase.result}
        transcript={phase.transcript}
        contacts={contacts}
        userName={userName}
        serverTts={status.tts}
        inline={inline}
        onRedo={() => {
          onTyping(false);
          check.reset();
        }}
        onDone={() => {
          onTyping(false);
          check.reset();
        }}
      />
    );
  }
  return (
    <HomeView
      status={status}
      recording={phase.kind === "recording"}
      level={check.level}
      seconds={check.seconds}
      interim={check.interim}
      online={online}
      userName={userName}
      startInTyping={typing}
      key={typing ? "typing" : "voice"}
      onStart={() => void check.beginHold()}
      onEnd={() => void check.endHold()}
      onSubmitText={(text) => void check.submitText(text)}
      onSubmitFile={(file) => void check.submitAudioFile(file)}
    />
  );
}
