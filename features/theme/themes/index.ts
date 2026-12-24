import type { ThemeName } from "@/features/theme/themeNames";
import { amiga } from "@/features/theme/themes/amiga";
import { atariTos } from "@/features/theme/themes/atariTos";
import { beOs } from "@/features/theme/themes/beOs";
import { chromeOs } from "@/features/theme/themes/chromeOs";
import { classicMac } from "@/features/theme/themes/classicMac";
import { fedora } from "@/features/theme/themes/fedora";
import { geos } from "@/features/theme/themes/geos";
import { irix } from "@/features/theme/themes/irix";
import { kubuntu } from "@/features/theme/themes/kubuntu";
import { linuxMint } from "@/features/theme/themes/linuxMint";
import { macBigSur } from "@/features/theme/themes/macBigSur";
import { macLeopard } from "@/features/theme/themes/macLeopard";
import { macOsX } from "@/features/theme/themes/macOsX";
import { macSystem1 } from "@/features/theme/themes/macSystem1";
import { macYosemite } from "@/features/theme/themes/macYosemite";
import { nextStep } from "@/features/theme/themes/nextStep";
import { os2Warp } from "@/features/theme/themes/os2Warp";
import { riscOs } from "@/features/theme/themes/riscOs";
import { solarisCde } from "@/features/theme/themes/solarisCde";
import { ubuntu2404 } from "@/features/theme/themes/ubuntu2404";
import { ubuntu804 } from "@/features/theme/themes/ubuntu804";
import { win1 } from "@/features/theme/themes/win1";
import { win10 } from "@/features/theme/themes/win10";
import { win11 } from "@/features/theme/themes/win11";
import { win2000 } from "@/features/theme/themes/win2000";
import { win31 } from "@/features/theme/themes/win31";
import { win7 } from "@/features/theme/themes/win7";
import { win8 } from "@/features/theme/themes/win8";
import { win95 } from "@/features/theme/themes/win95";
import { win98 } from "@/features/theme/themes/win98";
import { winVista } from "@/features/theme/themes/winVista";
import { winXp } from "@/features/theme/themes/winXp";
import type { ThemeDefinition } from "@/features/theme/types";

/** Theme registry: compilation fails when a theme or one of its fields is missing. */
export const themes: Record<ThemeName, ThemeDefinition> = {
  Win1: win1,
  Win31: win31,
  Win95: win95,
  Win98: win98,
  Win2000: win2000,
  WinXP: winXp,
  WinVista: winVista,
  Win7: win7,
  Win8: win8,
  Win10: win10,
  Win11: win11,
  macSystem1,
  classicMac,
  macOSX: macOsX,
  macLeopard,
  macYosemite,
  macBigSur,
  ubuntu804,
  ubuntu2404,
  fedora,
  kubuntu,
  linuxMint,
  amiga,
  atariTos,
  geos,
  riscOs,
  irix,
  nextStep,
  os2Warp,
  beOs,
  solarisCde,
  chromeOs,
};
