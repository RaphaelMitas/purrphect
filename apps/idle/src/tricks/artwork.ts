import { atlasFrom } from "@/scene/atlas";
import data from "../../assets/tricks/atlas.json";

export const { frameNamed, frameAt } = atlasFrom(data);
