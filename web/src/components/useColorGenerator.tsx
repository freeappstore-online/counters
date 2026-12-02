import { useState } from "react";

const useColorGenerator = () => {
  const hex = Math.floor(Math.random() * 0xffffff).toString(16);

  const color = `#${hex.padStart(6, "0")}`;

  return color;
};
export default useColorGenerator;
