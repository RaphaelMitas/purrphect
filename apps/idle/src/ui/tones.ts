export interface Tone {
  edge: string;
  fill: string;
  lip: string;
  light?: string;
}

export const TONES = {
  paper: { edge: "#80536C", fill: "#FFFFFF", lip: "#F6DCDD" },
  mint: { edge: "#17505F", fill: "#5FCFAE", lip: "#2F9C94", light: "#9BEBBE" },
  pink: { edge: "#7A1F5C", fill: "#FF6F9F", lip: "#D8437F", light: "#FF9DB0" },
  asleep: { edge: "#80536C", fill: "#E9D3D6", lip: "#CDAEB6", light: "#F6E6E7" },
  plum: { edge: "#1D1236", fill: "#3D2A62", lip: "#21143F", light: "#5A4189" },
  butter: { edge: "#8A4324", fill: "#FFD36B", lip: "#E29A3A", light: "#FFEBA3" },
} satisfies Record<string, Tone>;

export type ToneName = keyof typeof TONES;
