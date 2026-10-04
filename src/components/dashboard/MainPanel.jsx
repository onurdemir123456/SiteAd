import React, { useState, useEffect } from "react";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";
import supabase from "../../helper/supabaseClient";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";

ChartJS.register(ArcElement, Tooltip, Legend, Title);

function UserDashboard() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const [activeCount, setActiveCount] = useState(0);
  const [apartmentLabel, setApartmentLabel] = useState("-");

  // ---------------- ANNOUNCEMENTS STATE ----------------
  const [announcements, setAnnouncements] = useState([]);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const fetchAnnouncements = async () => {
    const { data, error } = await supabase
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error) setAnnouncements(data);
  };

  const fetchCounts = async () => {
    const { data: authData } = await supabase.auth.getUser();
    const email = authData?.user?.email;
    if (!email) {
      setActiveCount(0);
      return;
    }

    const { data: residents, error: residentsError } = await supabase
      .from("residents")
      .select("apartment_id")
      .eq("email", email);
    const apartmentIds = [...new Set((residents || []).map((resident) => resident.apartment_id).filter(Boolean))];

    if (residentsError || apartmentIds.length === 0) {
      setActiveCount(0);
      return;
    }

    const { data: apartments, error: apartmentsError } = await supabase
      .from("apartments")
      .select("blok, kat, daire_no")
      .in("id", apartmentIds);
    const apartmentValues = (apartments || []).map((apartment) => `${apartment.blok}${apartment.kat}-${apartment.daire_no}`);

    if (apartmentsError || apartmentValues.length === 0) {
      setActiveCount(0);
      return;
    }

    const [complaints, faults, requests] = await Promise.all([
      supabase.from("sikayetler").select("id", { count: "exact", head: true }).eq("durum", "Açık").in("daire", apartmentValues),
      supabase.from("arizalar").select("id", { count: "exact", head: true }).eq("durum", "Açık").in("daire", apartmentValues),
      supabase.from("talepler").select("id", { count: "exact", head: true }).eq("durum", "Açık").in("daire", apartmentValues),
    ]);

    setActiveCount((complaints.count || 0) + (faults.count || 0) + (requests.count || 0));
  };

  const fetchUserApartments = async () => {
    const { data: authData } = await supabase.auth.getUser();
    const email = authData?.user?.email;
    if (!email) return;

    const { data: residents, error: residentsError } = await supabase
      .from("residents")
      .select("apartment_id")
      .eq("email", email);
    if (residentsError) return;

    const ids = [...new Set((residents || []).map((resident) => resident.apartment_id).filter(Boolean))];
    if (ids.length === 0) return;

    const { data: apartments, error: apartmentsError } = await supabase
      .from("apartments")
      .select("blok, kat, daire_no")
      .in("id", ids);
    if (!apartmentsError) {
      setApartmentLabel((apartments || []).map((apartment) => `${apartment.blok}${apartment.kat}-${apartment.daire_no}`).join(", ") || "-");
    }
  };

  useEffect(() => {
    Promise.resolve().then(() => {
      fetchCounts();
      fetchAnnouncements();
      fetchUserApartments();
    });
  }, []);

  // ---------------- CHART DATA ----------------
  const aidatData = {
    labels: [t("mainpaid"), t("mainunpaid")],
    datasets: [
      {
        data: [90, 30],
        backgroundColor: ["#2196f3", "#ff9800"],
        hoverOffset: 10,
      },
    ],
  };

  const enerjiData = {
    labels: [t("mainelectricity"), t("mainwater"), t("maingas")],
    datasets: [
      {
        data: [400, 150, 200],
        backgroundColor: ["#ffc107", "#00bcd4", "#8bc34a"],
        hoverOffset: 10,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: theme.text },
      },
      title: { display: true, font: { size: 12 }, color: theme.text },
    },
  };

  // ---------------- HELPERS ----------------
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString("tr-TR", { month: "long" });
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  };

  // ---------------- STYLES ----------------
  const styles = {
    container: { padding: "20px", fontFamily: "Arial, sans-serif", color: theme.text },
    cardsContainer: {
      display: "flex",
      gap: "20px",
      flexWrap: "wrap",
      marginBottom: "30px",
    },
    card: {
      background: theme.sectionBg,
      padding: "20px",
      borderRadius: "12px",
      flex: "1 1 200px",
      boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
      color: theme.text,
    },
    chartsContainer: { display: "flex", gap: "20px", flexWrap: "wrap" },
    chartCard: {
      background: theme.cardBg,
      padding: "20px",
      borderRadius: "12px",
      flex: "1 1 300px",
      boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
      color: theme.text,
    },
  };

  return (
    <div style={styles.container}>
      <h1>{t("dashboardtitle")}</h1>

      <div style={styles.cardsContainer}>
        <div style={styles.card}>
          <h2>{t("dashboardyourApartment")}</h2>
          <p>{apartmentLabel}</p>
        </div>

        <div style={styles.card}>
          <h2>{t("dashboardfeeStatus")}</h2>
          <p>{t("dashboardpaid")}: 1.200₺</p>
          <p>{t("dashboardtotalDebt")}: 1.500₺</p>
        </div>

        <div style={styles.card}>
          <h2>{t("dashboardopenRequests")}</h2>
          <p>{t("dashboardtotal")}: {activeCount}</p>
        </div>

        {/* -------- SCROLLABLE ANNOUNCEMENTS -------- */}
        <div style={styles.card}>
          <h2>{t("dashboardlatestAnnouncements")}</h2>
          <div style={{ maxHeight: "150px", overflowY: "auto" }}>
            {announcements.length === 0 && (
              <p>{t("dashboardnoAnnouncements")}</p>
            )}

            {announcements.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  setSelectedAnnouncement(item);
                  setShowModal(true);
                }}
                style={{
                  padding: "6px 8px",
                  marginBottom: "6px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  background: theme.announcementItemBg,
                  color: theme.text,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>• {item.title}</span>
                  <span style={{ fontSize: "12px", color: "#666" }}>
                    {formatDate(item.created_at)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* -------- CHARTS -------- */}
      <div style={styles.chartsContainer}>
        <div style={styles.chartCard}>
          <h2>{t("mainaidatUsage")}</h2>
          <Pie
            data={aidatData}
            options={{
              ...pieOptions,
              plugins: { title: { display: true, text: t("mainaidatUsage") } },
            }}
          />
        </div>

        <div style={styles.chartCard}>
          <h2>{t("mainenergyUsage")}</h2>
          <Pie
            data={enerjiData}
            options={{
              ...pieOptions,
              plugins: { title: { display: true, text: t("mainenergyUsage") } },
            }}
          />
        </div>
      </div>

      {/* -------- MODAL -------- */}
      {showModal && selectedAnnouncement && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            style={{
              background: theme.cardBg,
              color: theme.text,
              padding: "20px",
              borderRadius: "12px",
              width: "400px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>{selectedAnnouncement.title}</h2>
            <p style={{ fontSize: "12px", color: "#666" }}>
              {formatDate(selectedAnnouncement.created_at)}
            </p>
            <p>
              {selectedAnnouncement.description ||
                selectedAnnouncement.content ||
                t("dashboardnoContent")}
            </p>
            <button
              onClick={() => setShowModal(false)}
              style={{
                marginTop: "15px",
                padding: "10px 20px",
                background: "#2196f3",
                border: "none",
                color: "#fff",
                borderRadius: "8px",
              }}
            >
              {t("dashboardclose")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserDashboard;
