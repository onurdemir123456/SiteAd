import React, { useState, useEffect } from "react"; // 🔹 YENİ
import supabase from "../../helper/supabaseClient";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";

function AidatOdemeler() {
  const { t } = useLanguage();
  const { theme } = useTheme();

  const [showModal, setShowModal] = useState(false);

  

  const [apartments, setApartments] = useState([]);


  const [debts, setDebts] = useState([
]);

  const [formData, setFormData] = useState({
  block: "",
  floor: "",
  number: "",
  amount: "",
});


  const getCurrentMonth = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}-01`;
};

const getDebtPaymentStatus = (isPaid, periodMonth) => {
  if (isPaid) return "Ödendi";
  const debtMonth = String(periodMonth || "").slice(0, 7);
  const currentMonth = getCurrentMonth().slice(0, 7);
  return debtMonth >= currentMonth ? "Bekleniyor" : "Ödenmedi";
};


  const getCurrentMonthEnd = () => {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const year = end.getFullYear();
  const month = String(end.getMonth() + 1).padStart(2, "0");
  const day = String(end.getDate()).padStart(2, "0");

  
  return `${year}-${month}-${day}`;
};





useEffect(() => {
  fetchApartments();
  fetchDebts();
}, []);



  // 🔹 YENİ → Supabase SELECT
  const fetchDebts = async () => {
  const { data, error } = await supabase
    .from("debts")
    .select("*")
    .order("period_month", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Borçlar çekilemedi:", error);
    return;
  }

  setDebts(
    data.map(item => ({
      apartment: item.apartment,
      amount: item.amount + "₺",
      periodKey: String(item.period_month || "").slice(0, 7),
      lastDate: item.last_payment_date ? new Date(item.last_payment_date).toLocaleDateString("tr-TR") : "-",
      periodMonth: item.period_month ? new Date(`${item.period_month}T00:00:00`).toLocaleDateString("tr-TR", { month: "long", year: "numeric" }) : "-",
      paymentStatus: getDebtPaymentStatus(item.is_paid, item.period_month),
    }))
  );
};


const fetchApartments = async () => {
  const { data, error } = await supabase
    .from("apartments")
    .select(`
      blok,
      kat,
      daire_no
    `);

  console.log("APARTMENTS DATA =>", data);
  console.log("APARTMENTS ERROR =>", error);

  if (error) {
    console.error("Apartmanlar çekilemedi:", error);
    return;
  }

  setApartments(
    data.map(a => ({
      block: a.blok,
      floor: String(a.kat),
      number: String(a.daire_no),
    }))
  );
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

  const currentMonth = getCurrentMonth().slice(0, 7);
  const currentMonthDebts = debts.filter((item) => item.periodKey === currentMonth);
  const unpaidPastDebts = debts.filter((item) => item.paymentStatus === "Ödenmedi");

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>{t("duesPayments")}</h2>

      {/* Aidat Borçları */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("duesDebts")}</h3>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>{t("apartment")}</th>
              <th style={styles.th}>{t("debtAmount")}</th>
              <th style={styles.th}>{t("lastPaymentDate")}</th>
              <th style={styles.th}>Ödeme Durumu</th>
            </tr>
          </thead>
          <tbody>
  {currentMonthDebts.map((item, index) => (
    <tr key={index}>
      <td style={styles.td}>{item.apartment}</td>
      <td style={styles.td}>{item.amount}</td>
      <td style={styles.td}>{item.lastDate}</td>
      <td style={styles.td}>{item.paymentStatus}</td>
    </tr>
  ))}
</tbody>

        </table>
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Ödenmeyen Borçlar</h3>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>{t("apartment")}</th>
              <th style={styles.th}>Dönem</th>
              <th style={styles.th}>{t("debtAmount")}</th>
              <th style={styles.th}>{t("lastPaymentDate")}</th>
            </tr>
          </thead>
          <tbody>
            {unpaidPastDebts.length === 0 ? (
              <tr><td style={styles.td} colSpan="4">Ödenmeyen geçmiş dönem borcu bulunmuyor.</td></tr>
            ) : unpaidPastDebts.map((item, index) => (
              <tr key={`${item.apartment}-${item.periodMonth}-${index}`}>
                <td style={styles.td}>{item.apartment}</td>
                <td style={styles.td}>{item.periodMonth}</td>
                <td style={styles.td}>{item.amount}</td>
                <td style={styles.td}>{item.lastDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Ödeme Geçmişi */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("paymentHistory")}</h3>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>{t("apartment")}</th>
              <th style={styles.th}>{t("date")}</th>
              <th style={styles.th}>{t("amount")}</th>
              <th style={styles.th}>{t("paymentType")}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={styles.td}>A3-12</td>
              <td style={styles.td}>01/10/2025</td>
              <td style={styles.td}>1.200₺</td>
              <td style={styles.td}>Online (iyzico)</td>
            </tr>
            <tr>
              <td style={styles.td}>B2-08</td>
              <td style={styles.td}>01/09/2025</td>
              <td style={styles.td}>1.000₺</td>
              <td style={styles.td}>Online (Stripe)</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Ek Borç */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("addExtraDebt")}</h3>
        <button style={styles.btn} onClick={() => setShowModal(true)}>
  {t("addNewDebt")}
</button>

      </div>

      {/* Tahsilat Raporu */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("collectionReport")}</h3>
        <button style={styles.btn}>{t("viewReport")}</button>
      </div>

      {showModal && (
  <div style={{
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: "rgba(0,0,0,0.4)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  }}>
    <div style={{
      background: theme.cardBg,
      color: theme.text,
      padding: "20px",
      borderRadius: "8px",
      width: "350px",
    }}>
      <h3 style={{ marginBottom: "15px" }}>{t("addExtraDebt")}</h3>

      {/* Block */}
      <select
        style={{ width: "100%", marginBottom: "10px", padding: "8px" }}
        onChange={(e) => setFormData({ ...formData, block: e.target.value })}
      >
        <option value="">Blok Seç</option>
        {[...new Set(apartments.map(a => a.block))]
  .sort((a, b) => a.localeCompare(b, "tr"))
  .map(b => (
    <option key={b} value={b}>{b}</option>
))}

      </select>

      {/* Floor */}
      <select
        style={{ width: "100%", marginBottom: "10px", padding: "8px" }}
        onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
      >
        <option value="">Kat Seç</option>
        {[...new Set(
  apartments
    .filter(a => a.block === formData.block)
    .map(a => Number(a.floor))
)]
  .sort((a, b) => a - b)
  .map(f => (
    <option key={f} value={String(f)}>{f}</option>
))}
      </select>

      {/* Apartment No */}
      <select
        style={{ width: "100%", marginBottom: "10px", padding: "8px" }}
        onChange={(e) => setFormData({ ...formData, number: e.target.value })}
      >
        <option value="">Daire No</option>
        {[...new Set(
  apartments
    .filter(
      a =>
        a.block === formData.block &&
        a.floor === formData.floor
    )
    .map(a => Number(a.number))
)]
  .sort((a, b) => a - b)
  .map(n => (
    <option key={n} value={String(n)}>{n}</option>
))}

      </select>

      {/* Amount */}
      <input
  type="number"
  placeholder="Borç Miktarı"
  min="0"
  step="1"
  style={{ width: "100%", marginBottom: "15px", padding: "8px" }}
  value={formData.amount}
  onChange={(e) =>
    setFormData({ ...formData, amount: e.target.value })
  }
/>


      {/* 🔹 YENİ → SUPABASE INSERT */}
            <button
              style={styles.btn}
              onClick={async () => {
  // 🔴 ZORUNLU ALAN KONTROLÜ
  if (
    !formData.block ||
    !formData.floor ||
    !formData.number ||
    !formData.amount
  ) {
    alert("Lütfen tüm alanları doldurun");
    return;
  }

  if (Number(formData.amount) <= 0) {
    alert("Borç miktarı 0'dan büyük olmalıdır");
    return;
  }

  const apartmentValue = `${formData.block}${formData.floor}-${formData.number}`;

  // 🔍 1️⃣ BU DAİRE DAHA ÖNCE VAR MI?
  const { error: debtError } = await supabase.from("debts").upsert(
  [
    {
      apartment: apartmentValue,
      amount: Number(formData.amount),
      period_month: getCurrentMonth(),
      last_payment_date: getCurrentMonthEnd(),
      is_paid: false,
    },
  ],
  {
    onConflict: "apartment,period_month",
  }
);


  // ✅ BAŞARILI
  if (debtError) {
    alert("Borc kaydedilemedi: " + debtError.message);
    return;
  }

  setShowModal(false);
  setFormData({ block: "", floor: "", number: "", amount: "" });
  fetchDebts();
}}


            >
              Kaydet
            </button>

            <button
              style={{ ...styles.btn, background: "#f44336" }}
              onClick={() => setShowModal(false)}
            >
        İptal
      </button>
    </div>
  </div>
)}
    </div>
  );
}

export default AidatOdemeler;
