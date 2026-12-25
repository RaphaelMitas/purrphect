import { setBackgroundColorAsync } from "expo-system-ui";
import { mixWithOtherAudio } from "@/feel/sounds";
import { followTheGame } from "@/play";
import { followReduceMotion } from "@/scene/scene";
import { startClock } from "@/store/clock";

mixWithOtherAudio();
followReduceMotion();
followTheGame();
startClock();
setBackgroundColorAsync("#FFF7F2").catch(console.error);
