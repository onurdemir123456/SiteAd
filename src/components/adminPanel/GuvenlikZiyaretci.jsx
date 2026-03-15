import React, { useState, useEffect } from "react";
import supabase from "../../helper/supabaseClient";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";

function GuvenlikZiyaretci() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const [visitor, setVisitor] = useState({
  name: "",
  block: "",
  floor: "",
  apartment_no: "",
  phone: ""
});

const [visitors, setVisitors] = useState([]);
const insideVisitors = visitors.filter(v => !v.exit_time);
const [error, setError] = useState("");
const [vehicles, setVehicles] = useState([]);
const [selectedVisitor, setSelectedVisitor] = useState("");
const [plate, setPlate] = useState("");
const [exitVisitor, setExitVisitor] = useState("");
const saveVisitor = async () => {
  setError("");

  if (
    !visitor.name ||
    !visitor.block ||
    !visitor.floor ||
    !visitor.apartment_no ||
    !visitor.phone
  ) {
    alert("Tüm alanlar zorunludur");
    return;
  }

  

  // boşlukları temizle
  const phoneClean = visitor.phone.replace(/\s/g, "");

  if (!/^\d+$/.test(phoneClean)) {
    setError("Telefon sadece sayısal olmalıdır");
    return;
  }

  // 🔥 BURASI ÖNEMLİ
  const { error } = await supabase
    .from("visitors")
    .insert([
{
...visitor,
phone: phoneClean,
entry_time: new Date().toISOString(),
exit_time: null
}
]);

  if (error) {
    alert(error.message);
  } else {
    setVisitor({
      name: "",
      block: "",
      floor: "",
      apartment_no: "",
      phone: ""
    });

    fetchVisitors();
  }
};

const formatDate = (date) => {
  if (!date) return "-";
  return new Date(date).toLocaleString("tr-TR", {
    timeZone: "Europe/Istanbul",
  });
};


const fetchVisitors = async () => {
  const { data, error } = await supabase
    .from("visitors")
    .select("*")
    .order("created_at", { ascending: false });

  if (!error) setVisitors(data);
};

const exitVisitorHandler = async () => {

if(!exitVisitor){
alert("Ziyaretçi seçiniz");
return;
}

const { error } = await supabase
.from("visitors")
.update({
exit_time: new Date().toISOString()
})
.eq("id", exitVisitor);

if(error){
alert(error.message);
}else{

alert("Çıkış kaydedildi");

setExitVisitor("");

fetchVisitors();
}

};


useEffect(() => {
  fetchVisitors();
}, []);

const fetchVehicles = async () => {
  const { data } = await supabase
    .from("visitors_vehicles")
    .select(`
      *,
      visitors(name)
    `)
    .order("created_at", { ascending: false });

  if (data) setVehicles(data);
};

useEffect(() => {
  fetchVehicles();
}, []);


const usedVisitorIds = vehicles.map(v => v.visitor_id);

const availableVisitors = visitors.filter(
  v => !usedVisitorIds.includes(v.id)
);



const saveVehicle = async () => {

  if (!selectedVisitor || !plate) {
    alert("Araç sahibi ve plaka zorunlu");
    return;
  }

  const { error } = await supabase
    .from("visitors_vehicles")
    .insert([
      {
        visitor_id: selectedVisitor,
        plate: plate.toUpperCase()
      }
    ]);

  if (error) {
    alert(error.message);
  } else {
    alert("Araç eklendi");
    setSelectedVisitor("");
    setPlate("");

    fetchVehicles();
  }
};

// sadece harf (isim için)
const onlyLetters = (value) => {
  return value.replace(/[^a-zA-ZçÇğĞıİöÖşŞüÜ\s]/g, "");
};

// sadece sayı
const onlyNumbers = (value) => {
  return value.replace(/\D/g, "");
};

// telefon formatı → XXXX XXX XX XX
const formatPhone = (value) => {
  let cleaned = value.replace(/\D/g, "");
  cleaned = cleaned.slice(0, 11);

  if (cleaned.length > 4)
    cleaned = cleaned.slice(0, 4) + " " + cleaned.slice(4);
  if (cleaned.length > 8)
    cleaned = cleaned.slice(0, 8) + " " + cleaned.slice(8);
  if (cleaned.length > 11)
    cleaned = cleaned.slice(0, 11) + " " + cleaned.slice(11);

  return cleaned;
};
  
  // Stil tanımları, çeviri gerektirmediği için olduğu gibi bırakıldı.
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
      {/* Başlık */}
      <h2 style={styles.title}>{t("securitytitle")}</h2>
      <div style={styles.section}>
  <h3 style={styles.sectionTitle}>Ziyaretçiler</h3>

  <table style={styles.table}>
    <thead>
      <tr>
        <th style={styles.th}>Ad</th>
        <th style={styles.th}>Blok</th>
        <th style={styles.th}>Kat</th>
        <th style={styles.th}>Daire</th>
        <th style={styles.th}>Telefon</th>
        <th style={styles.th}>Giriş</th>
        <th style={styles.th}>Çıkış</th>
      </tr>
    </thead>

    <tbody>
      {visitors.map((v) => (
        <tr key={v.id}>
          <td style={styles.td}>{v.name}</td>
          <td style={styles.td}>{v.block}</td>
          <td style={styles.td}>{v.floor}</td>
          <td style={styles.td}>{v.apartment_no}</td>
          <td style={styles.td}>{v.phone}</td>
          <td style={styles.td}>
          {formatDate(v.entry_time)}
          </td>

          <td style={styles.td}>
          {v.exit_time ? formatDate(v.exit_time) : "İçeride"}
          </td>
          
        </tr>
      ))}
    </tbody>
  </table>
</div>

      {/* Ziyaretçi Ekleme */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("securityvisitortitle")}</h3>
        
        <input
  style={styles.input}
  value={visitor.name}
  onChange={(e) =>
    setVisitor({
      ...visitor,
      name: onlyLetters(e.target.value)
    })
  }
  placeholder="Ziyaretçi Adı"
/>

<input
  style={styles.input}
  value={visitor.block}
  onChange={(e) =>
    setVisitor({ ...visitor, block: e.target.value })
  }
  placeholder="Blok"
/>

<input
  style={styles.input}
  value={visitor.floor}
  onChange={(e) =>
    setVisitor({
      ...visitor,
      floor: onlyNumbers(e.target.value)
    })
  }
  placeholder="Kat"
/>

<input
  style={styles.input}
  value={visitor.apartment_no}
  onChange={(e) =>
    setVisitor({
      ...visitor,
      apartment_no: onlyNumbers(e.target.value)
    })
  }
  placeholder="Daire No"
/>

<input
  style={styles.input}
  value={visitor.phone}
  onChange={(e) =>
    setVisitor({
      ...visitor,
      phone: formatPhone(e.target.value)
    })
  }
  placeholder="Telefon"
  maxLength={14}
/>
        <button style={styles.btn} onClick={saveVisitor}>
  Ziyaretçi Kaydet
</button>

{error && <p style={{ color: "red" }}>{error}</p>}
      </div>

      {/* Çıkış Kaydı */}
      <div style={styles.section}>

<h3 style={styles.sectionTitle}>Ziyaretçi Çıkışı</h3>

<select
style={styles.input}
value={exitVisitor}
onChange={(e)=>setExitVisitor(e.target.value)}
>

<option value="">Ziyaretçi Seç</option>

{insideVisitors.map(v => (
<option key={v.id} value={v.id}>
{v.name} - Blok {v.block} Kat {v.floor} Daire {v.apartment_no}
</option>
))}

</select>

<button style={styles.btn} onClick={exitVisitorHandler}>
Çıkış Yap
</button>

</div>


    <div style={styles.section}>
  <h3 style={styles.sectionTitle}>Eklenen Araçlar</h3>

  <table style={styles.table}>
    <thead>
      <tr>
        <th style={styles.th}>Araç Sahibi</th>
        <th style={styles.th}>Plaka</th>
      </tr>
    </thead>
    <tbody>
      {vehicles.map((v) => (
        <tr key={v.id}>
          <td style={styles.td}>{v.visitors?.name}</td>
          <td style={styles.td}>{v.plate}</td>
        </tr>
      ))}
    </tbody>
  </table>
</div>

      {/* Plaka Kaydı */}
      <div style={styles.section}>
  <h3 style={styles.sectionTitle}>{t("securityplatetitle")}</h3>

  {/* ARAÇ SAHİBİ (ÖNCE) */}
  <select
    style={styles.input}
    value={selectedVisitor}
    onChange={(e) => setSelectedVisitor(e.target.value)}
  >
    <option value="">Araç Sahibi Seç</option>
    {availableVisitors.map(v => (
      <option key={v.id} value={v.id}>
        {v.name}
      </option>
    ))}
  </select>

  {/* PLAKA */}
  <input
    style={styles.input}
    placeholder="Plaka"
    value={plate}
    onChange={(e) => setPlate(e.target.value.toUpperCase())}
  />

  <button style={styles.btn} onClick={saveVehicle}>
    Plaka Kaydet
  </button>
</div>

      {/* Güvenlik Logları */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("securitylogstitle")}</h3>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>{t("securitylogsdate")}</th>
              <th style={styles.th}>{t("securitylogsuser")}</th>
              <th style={styles.th}>{t("securitylogsevent")}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={styles.td}>23/11/2025</td>
              <td style={styles.td}>{t("securitylogsuser_A")}</td> {/* Örnek kullanıcı A çevrildi */}
              <td style={styles.td}>{t("securitylogsdoorEntry")}</td>
            </tr>
            <tr>
              <td style={styles.td}>22/11/2025</td>
              <td style={styles.td}>{t("securitylogsuser_B")}</td> {/* Örnek kullanıcı B çevrildi */}
              <td style={styles.td}>{t("securitylogsvisitorEntry")}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Kamera İzleme */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("securitycameratitle")}</h3>
        <p>{t("securitycameradesc")}</p>
      </div>
    </div>
  );
}

export default GuvenlikZiyaretci;
