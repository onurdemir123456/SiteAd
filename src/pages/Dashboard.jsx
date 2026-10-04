// DashboardPanel.jsx
import React, { useState } from "react";
import ScrollableListBootstrap from "../components/ScrollableListBootStrap";
import DaireBlokYonetimi from "../components/dashboard/DaireBlokYonetimi";
import AidatOdemeler from "../components/dashboard/AidatOdemeler";
import TaleplerAriza from "../components/dashboard/TaleplerAriza";
import MesajlasmaChat from "../components/dashboard/MesajlasmaChat";
import MainPanel from "../components/dashboard/MainPanel";
import Duyurular from "../components/dashboard/Duyurular";
import SiparisYonetimi from "../components/dashboard/SiparisYonetimi";
import logoNoBg from "../assets/logoNoBg.png";
import Ayarlar from "../components/dashboard/Ayarlar";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";

function DashboardPanel() {
  const [activeComponent, setActiveComponent] = useState("Ana Panel");
  const { t } = useLanguage();
  const { theme } = useTheme();


  const renderComponent = () => {
    switch (activeComponent) {
      case "Ana Panel": return <MainPanel />;
      case "Duyurular": return <Duyurular />;
      case "Daireler": return <DaireBlokYonetimi />;
      case "Aidat": return <AidatOdemeler />;
      case "Talepler": return <TaleplerAriza />;
      case "Mesajlar": return <MesajlasmaChat />;
      case "Siparişler": return <SiparisYonetimi />;
      case "Ayarlar": return <Ayarlar />;

      default: return null;
    }
  };

  const buttons = [
    { label: t("menudashboard"), onClick: () => setActiveComponent("Ana Panel") },
    { label: t("apartments"), onClick: () => setActiveComponent("Daireler") },
    { label: t("menuannouncements"), onClick: () => setActiveComponent("Duyurular") },
    { label: t("menudues"), onClick: () => setActiveComponent("Aidat") },
    { label: t("demands"), onClick: () => setActiveComponent("Talepler") },
    { label: "Sipariş Yönetimi", onClick: () => setActiveComponent("Siparişler") },
    { label: t("menumessages"), onClick: () => setActiveComponent("Mesajlar") },
    { label: t("menusettings"), onClick: () => setActiveComponent("Ayarlar") }
  ];

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", backgroundColor: theme.bg }}>

      {/* NAVBAR */}
      <div style={{
        height: "60px",
        minHeight: "60px",
        maxHeight: "60px",
        backgroundColor: theme.navbarBg,
        color: theme.navbarText,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "0 20px",
        fontSize: "20px",
        fontWeight: "bold",
        boxSizing: "border-box",
      }}>
        <span>{t("dashboardPanel")}</span>

        {/* LOGO */}
        <img
          src={logoNoBg}
          alt="Logo"
          style={{ height: "40px", objectFit: "contain" }}
        />
      </div>

      {/* ALT KISIM (sidebar + content) */}
      <div style={{ display: "flex", flex: 1 }}>

        {/* SIDEBAR */}
        <div style={{
          width: "150px",
          backgroundColor: theme.sidebarBg,
          padding: "10px",
          borderRight: `1px solid ${theme.border}`
        }}>
          <ScrollableListBootstrap
            items={buttons}
            height="100%"
            width="150px"
            buttonStyle={{
              width: 135,
              height: 50,
              backgroundColor: theme.sidebarBtnBg,
              color: theme.sidebarBtnText,
              border: "none",
              marginBottom: "10px",
            }}
          />
        </div>

        {/* CONTENT */}
        <div style={{ flex: 1, padding: "20px", overflowY: "auto", backgroundColor: theme.bg }}>
          {renderComponent()}
        </div>
      </div>

    </div>
  );
}

export default DashboardPanel;
