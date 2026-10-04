import React, { useCallback, useEffect, useState } from "react";
import supabase from "../../helper/supabaseClient";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";

const emptyForm = {
  full_name: "",
  role: "",
  unit: "",
  phone: "",
  email: "",
  shift_start: "",
  shift_end: "",
  task_completion: "",
  performance_score: "",
  active: true,
};

function PersonelYonetimi() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const [staff, setStaff] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const fetchStaff = useCallback(async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("staffs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Personel listesi alinamadi: " + error.message);
      setStaff([]);
      setLoading(false);
      return;
    }

    setStaff(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    Promise.resolve().then(fetchStaff);
  }, [fetchStaff]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const calculateTotalHours = (start, end) => {
    if (!start || !end) return "-";

    const [startHour, startMinute] = start.split(":").map(Number);
    const [endHour, endMinute] = end.split(":").map(Number);
    const startTotal = startHour * 60 + startMinute;
    const endTotal = endHour * 60 + endMinute;
    const diff = endTotal >= startTotal
      ? endTotal - startTotal
      : endTotal + 24 * 60 - startTotal;

    return `${Math.round((diff / 60) * 10) / 10} ${t("personnelhours")}`;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!formData.full_name || !formData.role || !formData.unit) {
      setMessage("Ad soyad, gorev ve birim zorunludur.");
      return;
    }

    setSaving(true);

    const payload = {
      full_name: formData.full_name.trim(),
      role: formData.role.trim(),
      unit: formData.unit.trim(),
      phone: formData.phone.trim() || null,
      email: formData.email.trim() || null,
      shift_start: formData.shift_start || null,
      shift_end: formData.shift_end || null,
      task_completion: formData.task_completion === "" ? null : Number(formData.task_completion),
      performance_score: formData.performance_score === "" ? null : Number(formData.performance_score),
      active: formData.active,
    };

    const { error } = await supabase.from("staffs").insert([payload]);

    if (error) {
      setMessage("Personel kaydedilemedi: " + error.message);
      setSaving(false);
      return;
    }

    setFormData(emptyForm);
    setMessage("Personel kaydedildi.");
    setSaving(false);
    fetchStaff();
  };

  const deleteStaff = async (id) => {
    const { error } = await supabase.from("staffs").delete().eq("id", id);

    if (error) {
      setMessage("Personel silinemedi: " + error.message);
      return;
    }

    setMessage("Personel silindi.");
    fetchStaff();
  };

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
    formGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
      gap: "10px",
      alignItems: "end",
    },
    field: {
      display: "flex",
      flexDirection: "column",
      gap: "5px",
      fontSize: "13px",
      fontWeight: "600",
    },
    input: {
      padding: "8px",
      borderRadius: "5px",
      border: `1px solid ${theme.border}`,
      background: theme.cardBg,
      color: theme.text,
      fontSize: "14px",
      boxSizing: "border-box",
    },
    checkboxRow: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      minHeight: "37px",
      fontSize: "14px",
    },
    tableWrap: {
      overflowX: "auto",
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      marginTop: "10px",
      textAlign: "left",
      minWidth: "980px",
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
      marginTop: "5px",
    },
    dangerBtn: {
      padding: "6px 10px",
      background: "#f44336",
      border: "none",
      borderRadius: "5px",
      cursor: "pointer",
      color: "#fff",
      fontSize: "13px",
    },
    message: {
      marginTop: "10px",
      fontSize: "14px",
    },
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>{t("personneltitle")}</h2>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Personel Girisi</h3>
        <form onSubmit={handleSubmit}>
          <div style={styles.formGrid}>
            <label style={styles.field}>
              Ad Soyad
              <input
                style={styles.input}
                value={formData.full_name}
                onChange={(e) => handleChange("full_name", e.target.value)}
                placeholder="Ad Soyad"
              />
            </label>

            <label style={styles.field}>
              {t("personneltask")}
              <input
                style={styles.input}
                value={formData.role}
                onChange={(e) => handleChange("role", e.target.value)}
                placeholder="Gorev"
              />
            </label>

            <label style={styles.field}>
              {t("personnelunit")}
              <input
                style={styles.input}
                value={formData.unit}
                onChange={(e) => handleChange("unit", e.target.value)}
                placeholder="Birim"
              />
            </label>

            <label style={styles.field}>
              Telefon
              <input
                style={styles.input}
                value={formData.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="Telefon"
              />
            </label>

            <label style={styles.field}>
              E-posta
              <input
                style={styles.input}
                type="email"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="E-posta"
              />
            </label>

            <label style={styles.field}>
              {t("personnelstart")}
              <input
                style={styles.input}
                type="time"
                value={formData.shift_start}
                onChange={(e) => handleChange("shift_start", e.target.value)}
              />
            </label>

            <label style={styles.field}>
              {t("personnelend")}
              <input
                style={styles.input}
                type="time"
                value={formData.shift_end}
                onChange={(e) => handleChange("shift_end", e.target.value)}
              />
            </label>

            <label style={styles.field}>
              {t("personneltaskCompletion")} (%)
              <input
                style={styles.input}
                type="number"
                min="0"
                max="100"
                value={formData.task_completion}
                onChange={(e) => handleChange("task_completion", e.target.value)}
                placeholder="0-100"
              />
            </label>

            <label style={styles.field}>
              {t("personnelperformancePercent")}
              <input
                style={styles.input}
                type="number"
                min="0"
                max="100"
                value={formData.performance_score}
                onChange={(e) => handleChange("performance_score", e.target.value)}
                placeholder="0-100"
              />
            </label>

            <label style={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={formData.active}
                onChange={(e) => handleChange("active", e.target.checked)}
              />
              Aktif
            </label>
          </div>

          <button style={styles.btn} type="submit" disabled={saving}>
            {saving ? "Kaydediliyor..." : "Personel Kaydet"}
          </button>
          {message && <div style={styles.message}>{message}</div>}
        </form>
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("personneltaskDistribution")}</h3>
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>{t("personnelstaff")}</th>
                <th style={styles.th}>{t("personneltask")}</th>
                <th style={styles.th}>{t("personnelunit")}</th>
                <th style={styles.th}>Telefon</th>
                <th style={styles.th}>E-posta</th>
                <th style={styles.th}>{t("personnelworkHours")}</th>
                <th style={styles.th}>{t("personneltaskCompletion")}</th>
                <th style={styles.th}>{t("personnelperformancePercent")}</th>
                <th style={styles.th}>Durum</th>
                <th style={styles.th}>Islem</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td style={styles.td} colSpan="10">Yukleniyor...</td>
                </tr>
              )}

              {!loading && staff.length === 0 && (
                <tr>
                  <td style={styles.td} colSpan="10">Kayitli personel bulunmuyor.</td>
                </tr>
              )}

              {!loading && staff.map((item) => (
                <tr key={item.id}>
                  <td style={styles.td}>{item.full_name}</td>
                  <td style={styles.td}>{item.role}</td>
                  <td style={styles.td}>{item.unit}</td>
                  <td style={styles.td}>{item.phone || "-"}</td>
                  <td style={styles.td}>{item.email || "-"}</td>
                  <td style={styles.td}>
                    {item.shift_start || "-"} / {item.shift_end || "-"}
                    <br />
                    {calculateTotalHours(item.shift_start, item.shift_end)}
                  </td>
                  <td style={styles.td}>
                    {item.task_completion === null ? "-" : `%${item.task_completion}`}
                  </td>
                  <td style={styles.td}>
                    {item.performance_score === null ? "-" : `%${item.performance_score}`}
                  </td>
                  <td style={styles.td}>{item.active ? "Aktif" : "Pasif"}</td>
                  <td style={styles.td}>
                    <button
                      style={styles.dangerBtn}
                      type="button"
                      onClick={() => deleteStaff(item.id)}
                    >
                      Sil
                    </button>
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

export default PersonelYonetimi;
