/** useTheme: read the current theme and toggle it. */
import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext.jsx";

export const useTheme = () => useContext(ThemeContext);
