/**
 * @module installer/bundled-miniconda
 * Use the pre-bundled Miniconda installation already present on the
 * GitHub Actions runner image, avoiding any download or install step.
 *
 * @category Installers
 */

import * as types from "../types";
import { MINICONDA_DIR_PATH } from "../constants";

/**
 * Architectures a pre-installed `$CONDA` is used on.
 *
 * GitHub-hosted images bundle Miniconda for x64 only, but self-hosted runners
 * can pre-install one for their own architecture. `aarch64` is what Linux ARM
 * runners report (`arm64` is renamed in `input.ts`); `arm64` is macOS on Apple
 * silicon.
 */
const BUNDLED_ARCHITECTURES = ["x64", "aarch64", "arm64"];

/**
 * Provide a path to the pre-bundled (but probably old) Miniconda base installation
 *
 * ### Note
 * This is the "cheapest" provider: if miniconda is already on disk, it can be
 * fastest to avoid the download/install and use what's already on the image.
 */
export const bundledMinicondaUser: types.IInstallerProvider = {
  label: "use bundled Miniconda",
  provides: async (inputs, _options) => {
    return (
      inputs.minicondaVersion === "" &&
      inputs.miniforgeVariant === "" &&
      inputs.miniforgeVersion === "" &&
      BUNDLED_ARCHITECTURES.includes(inputs.architecture) &&
      inputs.installerUrl === "" &&
      MINICONDA_DIR_PATH.length > 0
    );
  },
  installerPath: async (_inputs, options) => {
    // No actions are performed. This is the only place `useBundled` will ever be true.
    return {
      localInstallerPath: "",
      options: {
        ...options,
        useBundled: true,
      },
    };
  },
};
