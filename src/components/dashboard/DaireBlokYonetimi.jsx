import React, { useCallback, useEffect, useState } from "react";
import supabase from "../../helper/supabaseClient";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";

function DaireBlokYonetimi() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const [residentApartments, setResidentApartments] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const fetchApartmentDetails = useCallback(async () => {
    setLoading(true);
    setMessage("");

    const { data: authData, error: authError } = await supabase.auth.getUser();
    const currentUser = authData?.user;

    if (authError || !currentUser?.email) {
      setMessage("Kullanici bilgisi alinamadi.");
      setLoading(false);
      return;
    }

    const { data: residents, error: residentsError } = await supabase
      .from("residents")
      .select("id, kisi, telefon, email, apartment_id")
      .eq("email", currentUser.email);

    if (residentsError) {
      setMessage("Daire bilgisi alinamadi.");
      setLoading(false);
      return;
    }

    const apartmentIds = (residents || []).map((resident) => resident.apartment_id).filter(Boolean);
    if (apartmentIds.length === 0) {
      setResidentApartments([]);
      setVehicles([]);
      setLoading(false);
      return;
    }

    const [{ data: apartments, error: apartmentsError }, { data: vehicleData, error: vehiclesError }] = await Promise.all([
      supabase.from("apartments").select("id, blok, kat, daire_no, durum").in("id", apartmentIds),
      supabase.from("vehicles").select("id, resident_id, plaka, marka, model, renk").in("resident_id", (residents || []).map((resident) => resident.id)),
    ]);

    if (apartmentsError || vehiclesError) {
      setMessage("Daire bilgileri alinamadi.");
      setLoading(false);
      return;
    }

    const apartmentById = new Map((apartments || []).map((apartment) => [apartment.id, apartment]));
    setResidentApartments((residents || []).map((resident) => ({
      resident,
      apartment: apartmentById.get(resident.apartment_id),
    })).filter((item) => item.apartment));
    setVehicles(vehicleData || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    Promise.resolve().then(fetchApartmentDetails);
  }, [fetchApartmentDetails]);

  const styles = {
    container: { padding: "20px", fontFamily: "Arial, sans-serif", color: theme.text },
    title: { fontSize: "24px", fontWeight: "bold", marginBottom: "20px" },
    section: {
      marginBottom: "30px",
      padding: "15px",
      background: theme.cardBg,
      borderRadius: "8px",
      boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    },
    sectionTitle: { fontSize: "18px", fontWeight: "600", marginBottom: "10px" },
    infoBox: {
      background: theme.infoBoxBg,
      padding: "12px",
      borderRadius: "6px",
      lineHeight: "1.6",
      fontSize: "15px",
      color: theme.text,
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      marginTop: "10px",
      textAlign: "left",
    },
    th: {
      padding: "10px 12px",
      borderBottom: `1px solid ${theme.border}`,
      backgroundColor: theme.thBg,
      fontWeight: "600",
      color: theme.text,
    },
    td: {
      padding: "10px 12px",
      borderBottom: `1px solid ${theme.border}`,
      fontSize: "15px",
      color: theme.text,
    },
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>{t("apartmenttitle")}</h2>

      {loading && <p>Yukleniyor...</p>}
      {!loading && message && <p>{message}</p>}
      {!loading && !message && residentApartments.length === 0 && <p>Dairenize ait kayit bulunamadi.</p>}

      {!loading && !message && residentApartments.map(({ resident, apartment }) => (
        <React.Fragment key={resident.id}>
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>{t("apartmentdetails")}</h3>
            <div style={styles.infoBox}>
              <p><strong>{t("apartmentblock")}:</strong> {apartment.blok}</p>
              <p><strong>{t("apartmentfloor")}:</strong> {apartment.kat}</p>
              <p><strong>{t("apartmentnumber")}:</strong> {apartment.daire_no}</p>
              <p><strong>{t("apartmentstatus")}:</strong> {apartment.durum || "-"}</p>
            </div>
          </div>

          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>{t("apartmentowner")}</h3>
            <div style={styles.infoBox}>
              <p><strong>{t("apartmentname")}:</strong> {resident.kisi || "-"}</p>
              <p><strong>{t("apartmentphone")}:</strong> {resident.telefon || "-"}</p>
              <p><strong>{t("apartmentemail")}:</strong> {resident.email || "-"}</p>
            </div>
          </div>

          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>{t("apartmentvehicle")}</h3>
            <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>{t("apartmentplate")}</th>
              <th style={styles.th}>{t("apartmentbrand")}</th>
              <th style={styles.th}>{t("apartmentmodel")}</th>
              <th style={styles.th}>{t("apartmentcolor")}</th>
            </tr>
          </thead>
              <tbody>
                {vehicles.filter((vehicle) => vehicle.resident_id === resident.id).length === 0 && (
                  <tr><td style={styles.td} colSpan="4">Arac kaydi bulunmuyor.</td></tr>
                )}
                {vehicles.filter((vehicle) => vehicle.resident_id === resident.id).map((vehicle) => (
                  <tr key={vehicle.id}>
                    <td style={styles.td}>{vehicle.plaka || "-"}</td>
                    <td style={styles.td}>{vehicle.marka || "-"}</td>
                    <td style={styles.td}>{vehicle.model || "-"}</td>
                    <td style={styles.td}>{vehicle.renk || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}

export default DaireBlokYonetimi;
