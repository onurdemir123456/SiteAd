import { createContext, useContext, useState, useEffect } from "react";
import supabase from "../helper/supabaseClient";

const ThemeContext = createContext();

export const lightTheme = {
  bg: "#f5f5f5",
  cardBg: "#ffffff",
  navbarBg: "#dadadaff",
  navbarText: "#000000",
  sidebarBg: "#f0f0f0",
  sidebarBtnBg: "#ffffff",
  sidebarBtnText: "#000000",
  text: "#333333",
  textSecondary: "#666666",
  textMuted: "#999999",
  border: "#dddddd",
  thBg: "#f5f5f5",
  inputBg: "#ffffff",
  inputBorder: "#cccccc",
  sectionBg: "#f9f9f9",
  infoBoxBg: "#f2f2f2",
  hoverBg: "#e4e4e4",
  announcementItemBg: "#f7f7f7",
  activeTabBg: "#e8f1ff",
  activeTabBorder: "#b5d0ff",
  listItemBorder: "#dddddd",
  chatBoxBg: "#f9f9f9",
  chatBoxBorder: "#cccccc",
};

export const darkTheme = {
  bg: "#121212",
  cardBg: "#1e1e1e",
  navbarBg: "#1a1a1a",
  navbarText: "#e0e0e0",
  sidebarBg: "#1a1a1a",
  sidebarBtnBg: "#2a2a2a",
  sidebarBtnText: "#e0e0e0",
  text: "#e0e0e0",
  textSecondary: "#aaaaaa",
  textMuted: "#777777",
  border: "#333333",
  thBg: "#2a2a2a",
  inputBg: "#2a2a2a",
  inputBorder: "#444444",
  sectionBg: "#252525",
  infoBoxBg: "#252525",
  hoverBg: "#333333",
  announcementItemBg: "#252525",
  activeTabBg: "#1a2a4a",
  activeTabBorder: "#2a4a7a",
  listItemBorder: "#333333",
  chatBoxBg: "#1a1a1a",
  chatBoxBorder: "#333333",
};

export function ThemeProvider({ children }) {
  const stored = localStorage.getItem("theme") || "light";
  const [mode, setMode] = useState(stored);

  const theme = mode === "dark" ? darkTheme : lightTheme;
  const isDark = mode === "dark";

  useEffect(() => {
    const loadTheme = async () => {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData?.user) return;

      const { data } = await supabase
        .from("settings")
        .select("theme")
        .eq("id", authData.user.id)
        .single();

      if (data?.theme) {
        setMode(data.theme);
        localStorage.setItem("theme", data.theme);
      }
    };
    loadTheme();
  }, []);

  const changeTheme = (newMode) => {
    setMode(newMode);
    localStorage.setItem("theme", newMode);
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark, mode, changeTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
