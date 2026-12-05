export const shipConfig: { modelPath: string | null } = { modelPath: null };

export type SceneProps = {
  index: number;
  preview: number | null;
  reduced: boolean;
  onReady: () => void;
  onArrive: (index: number) => void;
  onFail: () => void;
  onNavigate: (index: number) => void;
  onProgress: (value: number) => void;
};
