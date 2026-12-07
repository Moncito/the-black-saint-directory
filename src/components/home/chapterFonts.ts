import { Instrument_Serif } from "next/font/google";

/** EasyHire's display serif, for the rebuilt EasyHire screen only. */
export const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  display: "swap",
  preload: false,
});
