import React from "react";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";

function TeslimatlarKargo() {
  const { t } = useLanguage();
  const { theme } = useTheme();

  const styles = {
    container: { padding: "20px", fontFamily: "Arial, sans-serif", color: theme.text },
    title: { fontSize: "24px", fontWeight: "bold", marginBottom: "20px" },
    section: { marginBottom: "30px", padding: "15px", background: theme.cardBg, borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" },
    sectionTitle: { fontSize: "18px", fontWeight: "600", marginBottom: "10px" },
    table: { width: "100%", borderCollapse: "collapse", marginTop: "10px", textAlign: "left" },
    th: { padding: "10px 12px", borderBottom: `1px solid ${theme.border}`, backgroundColor: theme.thBg, fontWeight: "600", color: theme.text },
    td: { padding: "10px 12px", borderBottom: `1px solid ${theme.border}`, fontSize: "15px", color: theme.text },
    btn: { padding: "8px 12px", background: "#4caf50", border: "none", borderRadius: "5px", cursor: "pointer", color: "#fff", fontSize: "14px", marginRight: "10px", marginTop: "5px" },
    input: { padding: "8px", borderRadius: "5px", border: `1px solid ${theme.inputBorder}`, width: "100%", marginBottom: "10px", fontSize: "14px", boxSizing: "border-box", backgroundColor: theme.inputBg, color: theme.text },
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>{t("deliverytitle")}</h2>

      {/* Kargo Kayıt Defteri */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("deliverycargoRegistry")}</h3>
        <input style={styles.input} type="text" placeholder={t("deliveryplaceholderCargoCompany")} />
        <input style={styles.input} type="text" placeholder={t("deliveryplaceholderTrackingNo")} />
        <input style={styles.input} type="text" placeholder={t("deliveryplaceholderApartment")} />
        <button style={styles.btn}>{t("deliverysaveCargo")}</button>
      </div>

      {/* Teslim Edilen Paketler */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("deliverydeliveredPackages")}</h3>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>{t("deliverydate")}</th>
              <th style={styles.th}>{t("deliverycargoCompany")}</th>
              <th style={styles.th}>{t("deliverytrackingNo")}</th>
              <th style={styles.th}>{t("deliveryapartment")}</th>
              <th style={styles.th}>{t("deliverystatus")}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={styles.td}>23/11/2025</td>
              <td style={styles.td}>Yurtiçi Kargo</td>
              <td style={styles.td}>YT123456789</td>
              <td style={styles.td}>A3-12</td>
              <td style={styles.td}>{t("deliverydelivered")}</td>
            </tr>
            <tr>
              <td style={styles.td}>22/11/2025</td>
              <td style={styles.td}>MNG Kargo</td>
              <td style={styles.td}>MN987654321</td>
              <td style={styles.td}>B2-08</td>
              <td style={styles.td}>{t("deliverydelivered")}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Bildirim Gönderme */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("deliverysendNotification")}</h3>
        <input style={styles.input} type="text" placeholder={t("deliveryplaceholderApartment")} />
        <input style={styles.input} type="text" placeholder={t("deliverymessage")} />
        <button style={styles.btn}>{t("deliverysend")}</button>
      </div>
    </div>
  );
}

export default TeslimatlarKargo;
