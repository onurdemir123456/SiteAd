// UserAidat.jsx
import React, { useCallback, useEffect, useState } from "react";
import supabase from "../../helper/supabaseClient";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";

const formatApartment = (apartment) => {
  return `${apartment.blok}${apartment.kat}-${apartment.daire_no}`;
};

const formatCurrency = (amount) => {
  return `${Number(amount || 0).toLocaleString("tr-TR")} \u20BA`;
};

const formatDate = (date) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("tr-TR");
};

function AidatOdemeler() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const [debts, setDebts] = useState([]);
  const [userApartments, setUserApartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const fetchUserDebts = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    const { data: authData, error: authError } = await supabase.auth.getUser();
    const currentUser = authData?.user;

    if (authError || !currentUser?.email) {
      setErrorMessage("Kullanici bilgisi alinamadi.");
      setLoading(false);
      return;
    }

    const { data: residentData, error: residentError } = await supabase
      .from("residents")
      .select("apartment_id")
      .eq("email", currentUser.email);

    if (residentError) {
      setErrorMessage("Daire bilgisi alinamadi.");
      setLoading(false);
      return;
    }

    const apartmentIds = [
      ...new Set((residentData || []).map((item) => item.apartment_id).filter(Boolean)),
    ];

    if (apartmentIds.length === 0) {
      setUserApartments([]);
      setDebts([]);
      setLoading(false);
      return;
    }

    const { data: apartmentData, error: apartmentError } = await supabase
      .from("apartments")
      .select("id, blok, kat, daire_no")
      .in("id", apartmentIds);

    if (apartmentError) {
      setErrorMessage("Daire bilgisi alinamadi.");
      setLoading(false);
      return;
    }

    const apartmentValues = (apartmentData || []).map(formatApartment);
    setUserApartments(apartmentValues);

    if (apartmentValues.length === 0) {
      setDebts([]);
      setLoading(false);
      return;
    }

    const { data: debtsData, error: debtsError } = await supabase
      .from("debts")
      .select("*")
      .in("apartment", apartmentValues)
      .order("period_month", { ascending: false })
      .order("created_at", { ascending: false });

    if (debtsError) {
      setErrorMessage("Aidat borclari alinamadi.");
      setLoading(false);
      return;
    }

    setDebts(debtsData || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    Promise.resolve().then(fetchUserDebts);
  }, [fetchUserDebts]);

  const styles = {
    container: {
      padding: "20px",
      fontFamily: "Arial, sans-serif",
      color: theme.text,
    },
    title: {
      fontSize: "24px",
      fontWeight: "bold",
      marginBottom: "20px",
    },
    section: {
      marginBottom: "30px",
      padding: "15px",
      background: theme.cardBg,
      borderRadius: "8px",
      boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    },
    sectionTitle: {
      fontSize: "18px",
      fontWeight: "600",
      marginBottom: "10px",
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
    btn: {
      padding: "8px 12px",
      background: "#4caf50",
      border: "none",
      borderRadius: "5px",
      cursor: "pointer",
      color: "#fff",
      fontSize: "14px",
      marginRight: "10px",
    },
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>{t("paymenttitle")}</h2>

      {/* User Debt Status */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("paymentdebts")}</h3>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>{t("apartment")}</th>
              <th style={styles.th}>{t("paymentamount")}</th>
              <th style={styles.th}>{t("paymentdueDate")}</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td style={styles.td} colSpan="3">Yukleniyor...</td>
              </tr>
            )}

            {!loading && errorMessage && (
              <tr>
                <td style={styles.td} colSpan="3">{errorMessage}</td>
              </tr>
            )}

            {!loading && !errorMessage && userApartments.length === 0 && (
              <tr>
                <td style={styles.td} colSpan="3">Dairenize ait kayit bulunamadi.</td>
              </tr>
            )}

            {!loading && !errorMessage && userApartments.length > 0 && debts.length === 0 && (
              <tr>
                <td style={styles.td} colSpan="3">Dairenize ait aidat borcu bulunmuyor.</td>
              </tr>
            )}

            {!loading && !errorMessage && debts.map((debt) => (
              <tr key={debt.id || `${debt.apartment}-${debt.period_month}`}>
                <td style={styles.td}>{debt.apartment}</td>
                <td style={styles.td}>{formatCurrency(debt.amount)}</td>
                <td style={styles.td}>{formatDate(debt.last_payment_date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Payment History */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("paymenthistory")}</h3>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>{t("paymentdate")}</th>
              <th style={styles.th}>{t("paymentamount")}</th>
              <th style={styles.th}>{t("paymenttype")}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={styles.td}>01/10/2025</td>
              <td style={styles.td}>1.200₺</td>
              <td style={styles.td}>Online (iyzico)</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Online Payment */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("paymentonlinePayment")}</h3>
        <button style={styles.btn}>{t("paymentpayIyzico")}</button>
        <button style={styles.btn}>{t("paymentpayStripe")}</button>
      </div>
    </div>
  );
}

export default AidatOdemeler;
