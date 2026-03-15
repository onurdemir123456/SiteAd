import { BrowserRouter, Routes, Route } from "react-router-dom";
import RouteChangeTracker from "./RouteChangeTracker";
import Login from "./pages/Login.jsx";
import AdminPanel from "./pages/AdminPanel.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import { LanguageProvider } from "./context/LanguageContext";
import { ThemeProvider } from "./context/ThemeContext";
import SetPassword from "./pages/SetPassword.jsx";
function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
      <BrowserRouter>
        <RouteChangeTracker />


        <Routes>
          {/*Login page*/}
          <Route path="/" element={<Login />} />

          {/*dashboard*/}
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/adminPanel" element={<AdminPanel />} />
          <Route path="/set-password" element={<SetPassword />} />
        </Routes>


        

      </BrowserRouter>
      </ThemeProvider>
    </LanguageProvider>
  );
}

export default App;
