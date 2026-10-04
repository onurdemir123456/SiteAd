import React, { useState } from "react";
import supabase from "../../helper/supabaseClient";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";

function TaleplerAriza() {
  const { t } = useLanguage();
  const { theme } = useTheme();

  // --------------------------
  // STATE
  // --------------------------
  const [complaintTitle, setComplaintTitle] = useState("");
  const [complaintMsg, setComplaintMsg] = useState("");

  const [faultTitle, setFaultTitle] = useState("");
  const [faultMsg, setFaultMsg] = useState("");

  const [supportTitle, setSupportTitle] = useState("");
  const [supportMsg, setSupportMsg] = useState("");

  const getCurrentUserApartment = async () => {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    const email = authData?.user?.email;

    if (authError || !email) return null;

    const { data: resident, error: residentError } = await supabase
      .from("residents")
      .select("apartment_id")
      .eq("email", email)
      .limit(1)
      .maybeSingle();

    if (residentError || !resident?.apartment_id) return null;

    const { data: apartment, error: apartmentError } = await supabase
      .from("apartments")
      .select("blok, kat, daire_no")
      .eq("id", resident.apartment_id)
      .single();

    if (apartmentError || !apartment) return null;
    return `${apartment.blok}${apartment.kat}-${apartment.daire_no}`;
  };

  // -------------------------------
  // COMMON VALIDATION
  // -------------------------------
  const validateFields = (title, message) => {
    if (!title || !message) {
      alert(t("requestsemptyFields"));
      return false;
    }
    return true;
  };

  // -------------------------------
  // COMPLAINT
  // -------------------------------
  const submitComplaint = async () => {
    if (!validateFields(complaintTitle, complaintMsg)) return;
    const daire = await getCurrentUserApartment();
    if (!daire) {
      alert("Dairenize ait kayit bulunamadigi icin sikayet olusturulamadi.");
      return;
    }

    const { error } = await supabase.from("sikayetler").insert([
      {
        konu: complaintTitle,
        aciklama: complaintMsg,
        tarih: new Date().toISOString(),
        durum: "Açık",
        daire,
      },
    ]);

    if (error) {
      alert(t("requestscomplaintFail"));
    } else {
      alert(t("requestscomplaintSuccess"));
      setComplaintTitle("");
      setComplaintMsg("");
    }
  };

  // -------------------------------
  // FAULT
  // -------------------------------
  const submitFault = async () => {
    if (!validateFields(faultTitle, faultMsg)) return;
    const daire = await getCurrentUserApartment();
    if (!daire) {
      alert("Dairenize ait kayit bulunamadigi icin ariza bildirilemedi.");
      return;
    }

    const { error } = await supabase.from("arizalar").insert([
      {
        konu: faultTitle,
        aciklama: faultMsg,
        tarih: new Date().toISOString(),
        durum: "Açık",
        iscilik: "",
        tamamlanma: "0%",
        daire,
      },
    ]);

    if (error) {
      alert(t("requestsfaultFail"));
    } else {
      alert(t("requestsfaultSuccess"));
      setFaultTitle("");
      setFaultMsg("");
    }
  };

  // -------------------------------
  // SUPPORT
  // -------------------------------
  const submitSupport = async () => {
    if (!validateFields(supportTitle, supportMsg)) return;
    const daire = await getCurrentUserApartment();
    if (!daire) {
      alert("Dairenize ait kayit bulunamadigi icin talep olusturulamadi.");
      return;
    }

    const { error } = await supabase.from("talepler").insert([
      {
        konu: supportTitle,
        detay: supportMsg,
        tarih: new Date().toISOString(),
        durum: "Açık",
        daire,
      },
    ]);

    if (error) {
      alert(t("requestssupportFail"));
    } else {
      alert(t("requestssupportSuccess"));
      setSupportTitle("");
      setSupportMsg("");
    }
  };

  // -------------------------------
  // STYLES
  // -------------------------------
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
    btn: {
      padding: "8px 12px",
      background: "#4caf50",
      border: "none",
      borderRadius: "5px",
      cursor: "pointer",
      color: "#fff",
      fontSize: "14px",
      marginTop: "5px",
    },
    input: {
      padding: "8px",
      borderRadius: "5px",
      border: `1px solid ${theme.inputBorder}`,
      width: "100%",
      marginBottom: "10px",
      fontSize: "14px",
      boxSizing: "border-box",
      backgroundColor: theme.inputBg,
      color: theme.text,
    },
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>{t("requeststitle")}</h2>

      {/* -------- FAULT -------- */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("requestsfault")}</h3>

        <input
          style={styles.input}
          placeholder={t("requestsfaultTitle")}
          value={faultTitle}
          onChange={(e) => setFaultTitle(e.target.value)}
        />

        <textarea
          style={{ ...styles.input, height: 80 }}
          placeholder={t("requestsfaultDesc")}
          value={faultMsg}
          onChange={(e) => setFaultMsg(e.target.value)}
        />

        <button style={styles.btn} onClick={submitFault}>
          {t("requestsfaultSubmit")}
        </button>
      </div>

      {/* -------- SUPPORT -------- */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("requestssupport")}</h3>

        <input
          style={styles.input}
          placeholder={t("requestssupportTitle")}
          value={supportTitle}
          onChange={(e) => setSupportTitle(e.target.value)}
        />

        <textarea
          style={{ ...styles.input, height: 80 }}
          placeholder={t("requestssupportDesc")}
          value={supportMsg}
          onChange={(e) => setSupportMsg(e.target.value)}
        />

        <button style={styles.btn} onClick={submitSupport}>
          {t("requestssupportSubmit")}
        </button>
      </div>

      {/* -------- COMPLAINT -------- */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("requestscomplaint")}</h3>

        <input
          style={styles.input}
          placeholder={t("requestscomplaintTitle")}
          value={complaintTitle}
          onChange={(e) => setComplaintTitle(e.target.value)}
        />

        <textarea
          style={{ ...styles.input, height: 80 }}
          placeholder={t("requestscomplaintDesc")}
          value={complaintMsg}
          onChange={(e) => setComplaintMsg(e.target.value)}
        />

        <button style={styles.btn} onClick={submitComplaint}>
          {t("requestscomplaintSubmit")}
        </button>
      </div>
    </div>
  );
}

export default TaleplerAriza;
