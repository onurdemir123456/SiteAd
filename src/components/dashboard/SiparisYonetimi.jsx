import React, { useCallback, useEffect, useState } from "react";
import supabase from "../../helper/supabaseClient";
import { useTheme } from "../../context/ThemeContext";

const formatApartment = (apartment) => {
  return `${apartment.blok}${apartment.kat}-${apartment.daire_no}`;
};

function SiparisYonetimi() {
  const { theme } = useTheme();
  const [deliveries, setDeliveries] = useState([]);
  const [userApartments, setUserApartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setMessage("");

    const { data: authData, error: authError } = await supabase.auth.getUser();
    const currentUser = authData?.user;

    if (authError || !currentUser?.email) {
      setMessage("Kullanici bilgisi alinamadi.");
      setLoading(false);
      return;
    }

    const { data: residentData, error: residentError } = await supabase
      .from("residents")
      .select("apartment_id")
      .eq("email", currentUser.email);

    if (residentError) {
      setMessage("Daire bilgisi alinamadi.");
      setLoading(false);
      return;
    }

    const apartmentIds = [
      ...new Set((residentData || []).map((item) => item.apartment_id).filter(Boolean)),
    ];

    if (apartmentIds.length === 0) {
      setUserApartments([]);
      setDeliveries([]);
      setLoading(false);
      return;
    }

    const { data: apartmentData, error: apartmentError } = await supabase
      .from("apartments")
      .select("id, blok, kat, daire_no")
      .in("id", apartmentIds);

    if (apartmentError) {
      setMessage("Daire bilgisi alinamadi.");
      setLoading(false);
      return;
    }

    const apartmentValues = (apartmentData || []).map(formatApartment);
    setUserApartments(apartmentValues);

    if (apartmentValues.length === 0) {
      setDeliveries([]);
      setLoading(false);
      return;
    }

    const { data: deliveriesData, error: deliveriesError } = await supabase
      .from("cargo_deliveries")
      .select("*")
      .in("apartment", apartmentValues)
      .order("created_at", { ascending: false });

    if (deliveriesError) {
      setMessage("Siparisler alinamadi: " + deliveriesError.message);
      setLoading(false);
      return;
    }

    setDeliveries(deliveriesData || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    Promise.resolve().then(fetchOrders);
  }, [fetchOrders]);

  const confirmDelivery = async (id) => {
    setMessage("");

    const { error } = await supabase
      .from("cargo_deliveries")
      .update({
        status: "Teslim Edildi",
        delivered_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      setMessage("Teslim onayi kaydedilemedi: " + error.message);
      return;
    }

    setMessage("Teslim alindi olarak onaylandi.");
    fetchOrders();
  };

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("tr-TR");
  };

  const styles = {
    container: { padding: "20px", fontFamily: "Arial, sans-serif", color: theme.text },
    title: { fontSize: "24px", fontWeight: "bold", marginBottom: "20px" },
    section: { marginBottom: "30px", padding: "15px", background: theme.cardBg, borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" },
    sectionTitle: { fontSize: "18px", fontWeight: "600", marginBottom: "10px" },
    tableWrap: { overflowX: "auto" },
    table: { width: "100%", minWidth: "820px", borderCollapse: "collapse", marginTop: "10px", textAlign: "left" },
    th: { padding: "10px 12px", borderBottom: `1px solid ${theme.border}`, backgroundColor: theme.thBg, fontWeight: "600", color: theme.text },
    td: { padding: "10px 12px", borderBottom: `1px solid ${theme.border}`, fontSize: "15px", color: theme.text },
    btn: { padding: "8px 12px", background: "#4caf50", border: "none", borderRadius: "5px", cursor: "pointer", color: "#fff", fontSize: "14px" },
    disabledBtn: { padding: "8px 12px", background: "#9e9e9e", border: "none", borderRadius: "5px", color: "#fff", fontSize: "14px" },
    message: { marginBottom: "10px", fontSize: "14px" },
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Siparis Yonetimi</h2>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Kargolarim</h3>
        {message && <div style={styles.message}>{message}</div>}

        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Tarih</th>
                <th style={styles.th}>Kargo Firmasi</th>
                <th style={styles.th}>Takip No</th>
                <th style={styles.th}>Daire</th>
                <th style={styles.th}>Durum</th>
                <th style={styles.th}>Teslim Tarihi</th>
                <th style={styles.th}>Islem</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td style={styles.td} colSpan="7">Yukleniyor...</td>
                </tr>
              )}

              {!loading && userApartments.length === 0 && (
                <tr>
                  <td style={styles.td} colSpan="7">Dairenize ait kayit bulunamadi.</td>
                </tr>
              )}

              {!loading && userApartments.length > 0 && deliveries.length === 0 && (
                <tr>
                  <td style={styles.td} colSpan="7">Kargo kaydi bulunmuyor.</td>
                </tr>
              )}

              {!loading && deliveries.map((delivery) => (
                <tr key={delivery.id}>
                  <td style={styles.td}>{formatDate(delivery.created_at)}</td>
                  <td style={styles.td}>{delivery.cargo_company}</td>
                  <td style={styles.td}>{delivery.tracking_no}</td>
                  <td style={styles.td}>{delivery.apartment}</td>
                  <td style={styles.td}>{delivery.status}</td>
                  <td style={styles.td}>{formatDate(delivery.delivered_at)}</td>
                  <td style={styles.td}>
                    {delivery.status === "Beklemede" ? (
                      <button style={styles.btn} onClick={() => confirmDelivery(delivery.id)}>
                        Teslim Aldim
                      </button>
                    ) : (
                      <button style={styles.disabledBtn} disabled>
                        Onaylandi
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default SiparisYonetimi;
