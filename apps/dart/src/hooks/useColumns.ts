import { useWindowDimensions } from "react-native";

const TWO_COLUMNS = 1150;

export const useColumns = () => useWindowDimensions().width >= TWO_COLUMNS;
