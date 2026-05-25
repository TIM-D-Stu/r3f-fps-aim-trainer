import { create } from "zustand";

export type TargetData = {
  id: string;
  position: [number, number, number];
};

type GameState = {
  score: number;
  targets: TargetData[];
  shootTarget: (id: string) => void;
  resetTargets: () => void;
};

const makeTargets = (): TargetData[] => [
  { id: "target-1", position: [-6, 2.6, -8] },
  { id: "target-2", position: [5, 3.0, -6] },
  { id: "target-3", position: [-3, 4.2, 5] },
  { id: "target-4", position: [7, 2.1, 4] },
  { id: "target-5", position: [0, 5.0, -1] },
  { id: "target-6", position: [-8, 3.5, 2] },
  { id: "target-7", position: [3, 2.8, 8] },
  { id: "target-8", position: [8, 4.3, -2] }
];

export const useGameStore = create<GameState>((set) => ({
  score: 0,
  targets: makeTargets(),

  shootTarget: (id) =>
    set((state) => ({
      score: state.score + 1,
      targets: state.targets.filter((target) => target.id !== id)
    })),

  resetTargets: () =>
    set({
      score: 0,
      targets: makeTargets()
    })
}));
