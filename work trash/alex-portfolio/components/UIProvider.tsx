"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Modal from "./Modal";
import ContactForm from "./ContactForm";
import { GAMES, type GameId } from "@/lib/games";
import { useScores } from "./ScoresProvider";

const Snake = dynamic(() => import("./games/Snake"), { ssr: false });
const Memory = dynamic(() => import("./games/Memory"), { ssr: false });
const Typing = dynamic(() => import("./games/Typing"), { ssr: false });
const Aim = dynamic(() => import("./games/Aim"), { ssr: false });
const TicTacToe = dynamic(() => import("./games/TicTacToe"), { ssr: false });

const GAME_COMPONENTS: Record<GameId, React.ComponentType> = {
  snake: Snake, memory: Memory, typing: Typing, aim: Aim, tictactoe: TicTacToe,
};

type Ctx = { openGame: (id: GameId) => void; openContact: () => void };
const UICtx = createContext<Ctx | null>(null);

export function UIProvider({ children }: { children: React.ReactNode }) {
  const [game, setGame] = useState<GameId | null>(null);
  const [contact, setContact] = useState(false);
  const { total } = useScores();

  const openGame = useCallback((id: GameId) => setGame(id), []);
  const openContact = useCallback(() => setContact(true), []);
  const closeGame = useCallback(() => setGame(null), []);
  const closeContact = useCallback(() => setContact(false), []);
  const value = useMemo(() => ({ openGame, openContact }), [openGame, openContact]);

  const meta = GAMES.find((g) => g.id === game);
  const GameComp = game ? GAME_COMPONENTS[game] : null;

  return (
    <UICtx.Provider value={value}>
      {children}
      <Modal
        open={!!game}
        onClose={closeGame}
        title={meta ? `${meta.emoji} ${meta.title}` : ""}
        subtitle={meta ? `${meta.blurb} · Total score: ${total.toLocaleString()}` : undefined}
      >
        {GameComp && <GameComp key={game} />}
      </Modal>
      <Modal open={contact} onClose={closeContact} title="Get in touch" subtitle="Tell me about your project — I usually reply within a day.">
        <ContactForm onDone={closeContact} />
      </Modal>
    </UICtx.Provider>
  );
}

export function useUI() {
  const ctx = useContext(UICtx);
  if (!ctx) throw new Error("useUI must be used within UIProvider");
  return ctx;
}
