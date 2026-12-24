import { themeNames, type ThemeName } from "@/features/theme/themeNames";
import { themes } from "@/features/theme/themes";
import { themeFamilies, type ThemeFamily } from "@/features/theme/types";

export type ThemeGroup = {
  family: ThemeFamily;
  /** The same in every style, with an outline of its own that makes it visible on every colour. */
  logo: string;
  names: ThemeName[];
};

/** The styles as the theme switcher shows them: one group for every family, from old to new. */
export const themeGroups: readonly ThemeGroup[] = themeFamilies.map((family) => ({
  family,
  logo: `/icons/kinds/${family}.png`,
  names: themeNames
    .filter((name) => themes[name].system.family === family)
    .sort((one, two) => themes[one].system.year - themes[two].system.year),
}));
