import React, { useCallback, useEffect, useState } from "react";
import supabase from "../../helper/supabaseClient";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";

const emptyForm = {
  cargo_company: "",
  tracking_no: "",
  block: "",
  floor: "",
  apartment: "",
};

function TeslimatlarKargo() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const [formData, setFormData] = useState(emptyForm);
  const [apartments, setApartments] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const fetchDeliveries = useCallback(async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("cargo_deliveries")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Kargo kayitlari alinamadi: " + error.message);
      setDeliveries([]);
      setLoading(false);
      return;
    }

    setDeliveries(data || []);
    setLoading(false);
  }, []);

  const fetchApartments = useCallback(async () => {
    const { data, error } = await supabase
      .from("apartments")
      .select("blok, kat, daire_no")
      .order("blok", { ascending: true })
      .order("kat", { ascending: true })
      .order("daire_no", { ascending: true });

    if (error) {
      setMessage("Daire listesi alinamadi: " + error.message);
      setApartments([]);
      return;
    }

    setApartments(
      (data || []).map((apartment) => ({
        block: apartment.blok,
        floor: String(apartment.kat),
        number: String(apartment.daire_no),
      }))
    );
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      fetchDeliveries();
      fetchApartments();
    });
  }, [fetchApartments, fetchDeliveries]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const saveCargo = async () => {
    setMessage("");

    if (
      !formData.cargo_company ||
      !formData.tracking_no ||
      !formData.block ||
      !formData.floor ||
      !formData.apartment
    ) {
      setMessage("Kargo firmasi, takip no ve daire zorunludur.");
      return;
    }

    setSaving(true);
    const apartmentValue = `${formData.block}${formData.floor}-${formData.apartment}`;

    const { error } = await supabase.from("cargo_deliveries").insert([
      {
        cargo_company: formData.cargo_company.trim(),
        tracking_no: formData.tracking_no.trim(),
        apartment: apartmentValue,
        status: "Beklemede",
      },
    ]);

    if (error) {
      setMessage("Kargo kaydedilemedi: " + error.message);
      setSaving(false);
      return;
    }

    setFormData(emptyForm);
    setMessage("Kargo kaydedildi. Durum: Beklemede");
    setSaving(false);
    fetchDeliveries();
  };

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("tr-TR");
  };

  const blocks = [...new Set(apartments.map((apartment) => apartment.block))]
    .sort((a, b) => a.localeCompare(b, "tr"));
  const floors = [...new Set(
    apartments
      .filter((apartment) => apartment.block === formData.block)
      .map((apartment) => Number(apartment.floor))
  )].sort((a, b) => a - b);
  const apartmentNumbers = [...new Set(
    apartments
      .filter(
        (apartment) =>
          apartment.block === formData.block &&
          apartment.floor === formData.floor
      )
      .map((apartment) => Number(apartment.number))
  )].sort((a, b) => a - b);

  const styles = {
    container: { padding: "20px", fontFamily: "Arial, sans-serif", color: theme.text },
    title: { fontSize: "24px", fontWeight: "bold", marginBottom: "20px" },
    section: { marginBottom: "30px", padding: "15px", background: theme.cardBg, borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" },
    sectionTitle: { fontSize: "18px", fontWeight: "600", marginBottom: "10px" },
    formGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "10px", alignItems: "end" },
    tableWrap: { overflowX: "auto" },
    table: { width: "100%", minWidth: "860px", borderCollapse: "collapse", marginTop: "10px", textAlign: "left" },
    th: { padding: "10px 12px", borderBottom: `1px solid ${theme.border}`, backgroundColor: theme.thBg, fontWeight: "600", color: theme.text },
    td: { padding: "10px 12px", borderBottom: `1px solid ${theme.border}`, fontSize: "15px", color: theme.text },
    btn: { padding: "8px 12px", background: "#4caf50", border: "none", borderRadius: "5px", cursor: "pointer", color: "#fff", fontSize: "14px", marginRight: "10px", marginTop: "5px" },
    input: { padding: "8px", borderRadius: "5px", border: `1px solid ${theme.inputBorder}`, width: "100%", fontSize: "14px", boxSizing: "border-box", backgroundColor: theme.inputBg, color: theme.text },
    select: { padding: "8px", borderRadius: "5px", border: `1px solid ${theme.inputBorder}`, width: "100%", fontSize: "14px", boxSizing: "border-box", backgroundColor: theme.inputBg, color: theme.text },
    message: { marginTop: "10px", fontSize: "14px" },
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>{t("deliverytitle")}</h2>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("deliverycargoRegistry")}</h3>
        <div style={styles.formGrid}>
          <input
            style={styles.input}
            type="text"
            placeholder={t("deliveryplaceholderCargoCompany")}
            value={formData.cargo_company}
            onChange={(e) => handleChange("cargo_company", e.target.value)}
          />
          <input
            style={styles.input}
            type="text"
            placeholder={t("deliveryplaceholderTrackingNo")}
            value={formData.tracking_no}
            onChange={(e) => handleChange("tracking_no", e.target.value)}
          />
          <select
            style={styles.select}
            value={formData.block}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                block: e.target.value,
                floor: "",
                apartment: "",
              }))
            }
          >
            <option value="">Blok Sec</option>
            {blocks.map((block) => (
              <option key={block} value={block}>{block}</option>
            ))}
          </select>

          <select
            style={styles.select}
            value={formData.floor}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                floor: e.target.value,
                apartment: "",
              }))
            }
            disabled={!formData.block}
          >
            <option value="">Kat Sec</option>
            {floors.map((floor) => (
              <option key={floor} value={String(floor)}>{floor}</option>
            ))}
          </select>

          <select
            style={styles.select}
            value={formData.apartment}
            onChange={(e) => handleChange("apartment", e.target.value)}
            disabled={!formData.floor}
          >
            <option value="">Daire Sec</option>
            {apartmentNumbers.map((number) => (
              <option key={number} value={String(number)}>{number}</option>
            ))}
          </select>
        </div>
        <button style={styles.btn} onClick={saveCargo} disabled={saving}>
          {saving ? "Kaydediliyor..." : t("deliverysaveCargo")}
        </button>
        {message && <div style={styles.message}>{message}</div>}
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("deliverydeliveredPackages")}</h3>
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>{t("deliverydate")}</th>
                <th style={styles.th}>{t("deliverycargoCompany")}</th>
                <th style={styles.th}>{t("deliverytrackingNo")}</th>
                <th style={styles.th}>{t("deliveryapartment")}</th>
                <th style={styles.th}>{t("deliverystatus")}</th>
                <th style={styles.th}>Teslim Tarihi</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td style={styles.td} colSpan="6">Yukleniyor...</td>
                </tr>
              )}

              {!loading && deliveries.length === 0 && (
                <tr>
                  <td style={styles.td} colSpan="6">Kayitli kargo bulunmuyor.</td>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default TeslimatlarKargo;
