import React from "react";
import { useEffect, useState } from "react";
import supabase from "../../helper/supabaseClient";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";

function DaireBlokYonetimi() {

 const { t } = useLanguage();
 const { theme } = useTheme();
  const [apartments, setApartments] = useState([]);
  const [blok, setBlok] = useState("");
  const [kat, setKat] = useState("");
  const [daireNo, setDaireNo] = useState("");
  const [durum, setDurum] = useState("Boş");
  const [kisi, setKisi] = useState("");
  const [filterBlok, setFilterBlok] = useState("");
  const [filterKat, setFilterKat] = useState("");
  const uniqueBloklar = [...new Set(apartments.map(a => a.blok))].sort();
  const uniqueKatlar = [...new Set(apartments.map(a => a.kat))].sort((a, b) => a - b);
  const [filterDurum, setFilterDurum] = useState("");
  const [residents, setResidents] = useState([]);
  const [selectedKisi, setSelectedKisi] = useState("");


  const [rTelefon, setRTelefon] = useState("");
  const [rEmail, setREmail] = useState("");
  // Araç formunda seçilen kişi (dropdown)
  const [vKisi, setVKisi] = useState("");      

// Plaka input alanı için state
  const [vPlaka, setVPlaka] = useState("");    

// Marka input alanı için state
  const [vMarka, setVMarka] = useState("");    

// Model input alanı için state
  const [vModel, setVModel] = useState("");    

// Renk input alanı için state
  const [vRenk, setVRenk] = useState("");      

// Supabase'ten çekilecek araçlar listesi
  const [vehicles, setVehicles] = useState([]); 

  // ---------------------------
// Daire silme alanı için state'ler
// ---------------------------
  const [delBlok, setDelBlok] = useState("");
  const [delKat, setDelKat] = useState("");
  const [delDaireNo, setDelDaireNo] = useState("");

  // Kişi silme alanı için stateler
  const [delKisi, setDelKisi] = useState("");
  const [delTelefon, setDelTelefon] = useState("");
  // Araç silme alanı için stateler
  const [delVKisi, setDelVKisi] = useState("");
  const [delVPlaka, setDelVPlaka] = useState("");





  


  const filteredApartments = apartments.filter((a) => {
  return (
    (filterBlok === "" || a.blok === filterBlok) &&
    (filterKat === "" || a.kat === Number(filterKat)) &&
    (filterDurum === "" || a.durum === filterDurum)
  );
});

const isActive = (d) => filterDurum === d;

// dairelerdeki kişileri unique olarak al (Daire işlemleri için)
const uniqueApartmentKisiler = [...new Set(
  apartments
    .map(a => a.kisi)
    .filter(k => k && k.trim() !== "")
)];

// residents tablosundaki kişileri unique olarak al (Araç ve diğer kişi bazlı işlemler için)
const uniqueResidentKisiler = [...new Set(
  residents
    .map(r => r.kisi)
    .filter(k => k && k.trim() !== "")
)];


// -------------------------------------------------------------------
// Yeni kişi ekleme dropdown'u için kullanılacak liste
// Mantık:
//  - Apartmanlarda görünen kişileri al
//  - Ama eğer bu kişi zaten residents tablosunda kayıtlıysa
//    dropdown’dan çıkar → tekrar eklenmesini engelle
// -------------------------------------------------------------------
const availablePeopleForNewResident = uniqueApartmentKisiler.filter(
  (name) => !uniqueResidentKisiler.includes(name) 
);


// ---------------------------------------------------------
// vehicles tablosundaki kişileri (araç sahipleri) benzersiz al
// Amaç: Aynı kişi birden fazla kez araç sahibi olarak eklenmesin
// ---------------------------------------------------------
const uniqueVehicleKisiler = [...new Set(
  vehicles
    .map(v => v.kisi)                 // her aracın sahibini al
    .filter(k => k && k.trim() !== "") // boş olmayanları filtrele
)];


// -------------------------------------------------------------------
// Araç ekleme dropdown'u için kullanılacak liste
// Mantık:
//   - residents tablosundaki kişileri al (gerçek kişi listesi)
//   - Eğer kişi vehicles tablosunda varsa → dropdown’dan çıkar
// Böylece bir kişi ikinci kez araç sahibi olarak eklenemez
// -------------------------------------------------------------------
const availablePeopleForNewVehicle = uniqueResidentKisiler.filter(
  (name) => !uniqueVehicleKisiler.includes(name)
);










  useEffect(() => {
  fetchApartments();
}, []);


function toggleDurum(d) {
  setFilterDurum((prev) => (prev === d ? "" : d));
}




async function fetchApartments() {
  const { data, error } = await supabase.from("apartments").select("*");
  if (!error) setApartments(data);
}





async function addApartment() {
  if (!blok || !kat || !daireNo) {
    alert(t("apartmentRequiredFields"));
    return;
  }





  if ((durum === "Sahip" || durum === "Kiracı") && !kisi) {
  alert(t("apartmentPersonRequired"));
  return;
}


  const { data, error } = await supabase.from("apartments").insert([
    {
      blok: blok,
      kat: Number(kat),
      daire_no: Number(daireNo),
      durum: durum,
      kisi: kisi,
    },
  ]);

  if (error) {
  alert(t("apartmentAddError") + error.message);
} else {
  alert(t("apartmentAddSuccess"));
  fetchApartments(); // refresh list
}


  setBlok("");
  setKat("");
  setDaireNo("");
  setDurum("Boş");
  setKisi("");
}

// ----------------------
// DAİRE SİLME FONKSİYONU (Cascade Delete: resident + vehicle)
// ----------------------
async function deleteApartment() {

  if (!delBlok || !delKat || !delDaireNo) {
    alert(t("apartmentDeleteRequiredFields"));
    return;
  }

  // 1) Daireyi bul
  const { data: daireData, error: daireError } = await supabase
    .from("apartments")
    .select("*")
    .match({
      blok: delBlok,
      kat: Number(delKat),
      daire_no: Number(delDaireNo),
    });

  if (daireError) {
    alert(t("apartmentDeleteCheckError"));
    return;
  }

  if (!daireData || daireData.length === 0) {
    alert(t("apartmentNotFound"));
    return;
  }

  const apartmentId = daireData[0].id;

  // 2) Daireyi sil
  const { error: deleteError } = await supabase
    .from("apartments")
    .delete()
    .eq("id", apartmentId);

  if (deleteError) {
    alert("Silme hatası: " + deleteError.message);
    return;
  }

  alert("Daire silindi");

  // 3) Tabloları yenile
  fetchApartments();
  fetchResidents();
  fetchVehicles();

  // 4) Form temizle
  setDelBlok("");
  setDelKat("");
  setDelDaireNo("");
}





function formatPhone(value) {
  // Sadece rakamları al
  let cleaned = value.replace(/\D/g, "");

  // Format  (XXXX XXX XX XX)
  if (cleaned.length > 10) cleaned = cleaned.slice(0, 11);

  const formatted = cleaned
    .replace(/(\d{4})(\d{3})(\d{2})(\d{2})/, "$1 $2 $3 $4")
    .replace(/(\d{4})(\d{3})(\d{2})$/, "$1 $2 $3")
    .replace(/(\d{4})(\d{3})$/, "$1 $2")
    .replace(/(\d{4})$/, "$1");

  return formatted;
}


useEffect(() => {
  fetchResidents();
}, []);

async function fetchResidents() {
  const { data, error } = await supabase
    .from("residents")
    .select("*")
    .order("created_at", { ascending: false });

  if (!error) setResidents(data);
}



async function addResident() {

  if (!selectedKisi || !rTelefon || !rEmail) {
    alert(t("residentRequiredFields"));
    return;
  }

  const apartment = apartments.find(a => a.kisi === selectedKisi);

  if (!apartment) {
    alert("Daire bulunamadı");
    return;
  }

  // 1️⃣ Resident tablosuna ekle
  const { data: residentData, error } = await supabase
    .from("residents")
    .insert([
      {
        kisi: selectedKisi,
        telefon: rTelefon,
        email: rEmail,
        apartment_id: apartment.id
      },
    ])
    .select()
    .single();

  if (error) {
    alert(t("residentAddError") + error.message);
    return;
  }

  const { data: inviteData, error: inviteError } =
  await supabase.functions.invoke("invite-user", {
    body: { email: rEmail },
  });

if (inviteError) {
  await supabase.from("residents").delete().eq("id", residentData.id);
  alert("Invite gönderilemedi: " + inviteError.message);
  return;
}



  // local UI güncelle
  setResidents(prev => [residentData, ...prev]);

  alert("Kişi eklendi ve mail gönderildi ✅");

  fetchResidents();

  setSelectedKisi("");
  setRTelefon("");
  setREmail("");
}



// ----------------------
// KİŞİ SİLME (Cascade Delete: Araçları da siler)
// ----------------------
async function deleteResident() {

  if (!delKisi || !delTelefon) {
    alert(t("residentDeleteRequired"));
    return;
  }

  const { error } = await supabase
    .from("residents")
    .delete()
    .match({
      kisi: delKisi,
      telefon: delTelefon
    });

  if (error) {
    alert(t("residentDeleteError"));
    return;
  }

  alert("Kişi silindi (araçlar otomatik silindi)");

  fetchResidents();
  fetchVehicles();

  setDelKisi("");
  setDelTelefon("");
}



// Yeni araç ekleme fonksiyonu
async function addVehicle() {

  if (!vKisi || !vPlaka || !vMarka || !vModel || !vRenk) {
    alert(t("vehicleRequiredFields"));
    return;
  }

  const resident = residents.find(r => r.kisi === vKisi);

  if (!resident) {
    alert("Bu kişi residents tablosunda yok!");
    return;
  }

  const { error } = await supabase.from("vehicles").insert([
    {
      kisi: vKisi,              // 👈 isim yazılmaya devam ediyor
      resident_id: resident.id, // 👈 gerçek ilişki
      plaka: vPlaka,
      marka: vMarka,
      model: vModel,
      renk: vRenk,
    },
  ]);

  if (error) {
    alert("Supabase hata: " + error.message);
    return;
  }

  alert("Araç eklendi");

  fetchVehicles();

  setVKisi("");
  setVPlaka("");
  setVMarka("");
  setVModel("");
  setVRenk("");
}




// ----------------------
// ARAÇ SİLME FONKSİYONU (Kişi + Plaka doğrulamalı)
// ----------------------
async function deleteVehicle() {

  if (!delVKisi || !delVPlaka) {
  alert(t("vehicleDeleteRequiredFields"));
  return;
}


  // 1) Bu kişi + plaka var mı kontrol et
  const { data: checkData, error: checkError } = await supabase
    .from("vehicles")
    .select("*")
    .match({
      kisi: delVKisi,
      plaka: delVPlaka,
    });

 if (checkError) {
  alert(t("checkError"));
  return;
}

if (!checkData || checkData.length === 0) {
  alert(t("vehicleNotFoundForPerson"));
  return;
}


  // 2) Araç kaydını sil
  const { error: deleteError } = await supabase
    .from("vehicles")
    .delete()
    .match({
      kisi: delVKisi,
      plaka: delVPlaka,
    });

  if (deleteError) {
  alert(t("vehicleDeleteError"));
  return;
}

alert(t("vehicleDeleteSuccess"));


  // tabloyu yenile
  fetchVehicles();

  // inputları temizle
  setDelVKisi("");
  setDelVPlaka("");
}




// Supabase vehicles tablosundan tüm araçları çeker
async function fetchVehicles() {
  const { data, error } = await supabase
    .from("vehicles")                  // vehicles tablosu
    .select("*")                       // tüm kolonları al
    .order("created_at", { ascending: false });  // son eklenenler en üstte

  if (!error) setVehicles(data);       // hata yoksa state'e ata
}

// Component yüklenir yüklenmez araç verilerini çeker
useEffect(() => {
  fetchVehicles();                     // sayfa açıldığında çalışır
}, []);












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
    filterRow: {
      display: "flex",
      gap: "10px",
      marginTop: "10px",
    },
    select: {
      padding: "8px",
      borderRadius: "5px",
      border: `1px solid ${theme.inputBorder}`,
      minWidth: "120px",
      backgroundColor: theme.inputBg,
      color: theme.text,
    },
    btn: {
      padding: "8px 12px",
      background: theme.hoverBg,
      border: "none",
      borderRadius: "5px",
      cursor: "pointer",
      fontSize: "14px",
      color: theme.text,
    },
    infoBox: {
      background: theme.infoBoxBg,
      padding: "12px",
      borderRadius: "6px",
      lineHeight: "1.6",
      fontSize: "15px",
      color: theme.text,
    },
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>{t("apartmentBlockTitle")}</h2>

      {/* Daire Listesi */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>{t("apartmentList")}</h3>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>{t("block")}</th>  
              <th style={styles.th}>{t("floor")}</th>
              <th style={styles.th}>{t("apartmentNo")}</th>
              <th style={styles.th}>{t("status")}</th>
              <th style={styles.th}>{t("person")}</th>
            </tr>
          </thead>
          <tbody>
            {filteredApartments.map((d) => (
              <tr key={d.id}>
                <td style={styles.td}>{d.blok}</td>
                <td style={styles.td}>{d.kat}</td>
                <td style={styles.td}>{d.daire_no}</td>
                <td style={styles.td}>{d.durum}</td>
                <td style={styles.td}>{d.kisi || "-"}</td>
              </tr>
  ))}
          </tbody>
        </table>
      </div>


      {/* Daire Ekleme Formu */}
<div style={styles.section}>
  <h3 style={styles.sectionTitle}>{t("addNewApartment")}</h3>


  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
    
    <input
  style={styles.select}
  placeholder={t("blockPlaceholder")}
  value={blok}
  onChange={(e) => setBlok(e.target.value)}
  />

    <input
  style={styles.select}
  placeholder={t("floorPlaceholder")}
  value={kat}
  onChange={(e) => setKat(e.target.value)}
  type="number"
/>

<input
  style={styles.select}
  placeholder={t("apartmentNoPlaceholder")}
  value={daireNo}
  onChange={(e) => setDaireNo(e.target.value)}
  type="number"
/>

<select
  style={styles.select}
  value={durum}
  onChange={(e) => setDurum(e.target.value)}
>
  <option value="Sahip">{t("owner")}</option>
  <option value="Kiracı">{t("tenant")}</option>
  <option value="Boş">{t("empty")}</option>
</select>


    <input
  style={styles.select}
  placeholder={
    durum === "Boş"
      ? t("person")
      : t("personRequired")
  }
  value={kisi}
  onChange={(e) => setKisi(e.target.value)}
  disabled={durum === "Boş"}
/>

<button style={styles.btn} onClick={addApartment}>
  {t("addApartmentButton")}
</button>

  </div>
</div>



{/* Daire Silme Formu */}
<div style={styles.section}>
  <h3 style={styles.sectionTitle}>
    {t("deleteApartmentTitle")}
  </h3>

  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
    
    {/* Blok */}
    <input
      style={styles.select}
      placeholder={t("blockPlaceholder")}
      value={delBlok}
      onChange={(e) => setDelBlok(e.target.value)}
    />

    {/* Kat */}
    <input
      style={styles.select}
      placeholder={t("floor")}
      type="number"
      value={delKat}
      onChange={(e) => setDelKat(e.target.value)}
    />

    {/* Daire No */}
    <input
      style={styles.select}
      placeholder={t("apartmentNo")}
      type="number"
      value={delDaireNo}
      onChange={(e) => setDelDaireNo(e.target.value)}
    />

    <button
      style={{ ...styles.btn, background: "#ffb3b3" }}
      onClick={deleteApartment}
    >
      {t("deleteApartmentButton")}
    </button>
  </div>
</div>











      {/* Kat / Blok Bazlı Görüntüleme */}
<div style={styles.section}>
  <h3 style={styles.sectionTitle}>
    {t("filterByFloorBlock")}
  </h3>

  <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
    {/* BLOK ALANI */}
    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
      <input
        style={styles.select}
        list="blokListesi"
        placeholder={t("selectOrTypeBlock")}
        value={filterBlok}
        onChange={(e) => setFilterBlok(e.target.value.toUpperCase())}
      />

      <datalist id="blokListesi">
        {uniqueBloklar.map((b) => (
          <option key={b} value={b} />
        ))}
      </datalist>

      <span>
        <strong>{t("block")}:</strong> {filterBlok || t("none")}
      </span>
    </div>


          {/* KAT ALANI */}
<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
  <input
    style={styles.select}
    list="katListesi"
    placeholder={t("selectOrTypeFloor")}
    type="number"
    value={filterKat}
    onChange={(e) => setFilterKat(e.target.value)}
  />

            <datalist id="katListesi">
    {uniqueKatlar.map((k) => (
      <option key={k} value={k} />
    ))}
  </datalist>


            <span>
    <strong>{t("floor")}:</strong> {filterKat || t("none")}
  </span>
</div>

        </div>
      </div>
        

      {/* Owner / Tenant / Empty */}
<div style={styles.section}>
  <h3 style={styles.sectionTitle}>
    {t("ownerTenantFilter")}
  </h3>

  <div style={styles.filterRow}>

    {/* OWNER */}
    <button
      onClick={() => toggleDurum("Sahip")}
      style={{
        ...styles.btn,
        background: filterDurum === "Sahip" ? "#6fcf97" : "#e0e0e0",
      }}
    >
      {t("owner")}
    </button>

    {/* TENANT */}
    <button
      onClick={() => toggleDurum("Kiracı")}
      style={{
        ...styles.btn,
        background: filterDurum === "Kiracı" ? "#6fcf97" : "#e0e0e0",
      }}
    >
      {t("tenant")}
    </button>

    {/* EMPTY */}
    <button
      onClick={() => toggleDurum("Boş")}
      style={{
        ...styles.btn,
        background: filterDurum === "Boş" ? "#6fcf97" : "#e0e0e0",
      }}
    >
      {t("empty")}
    </button>

  </div>
</div>


{/* Resident Information */}
<div style={styles.section}>
  <h3 style={styles.sectionTitle}>{t("residentInfoTitle")}</h3>

  <table style={styles.table}>
    <thead>
      <tr>
        <th style={styles.th}>{t("person")}</th>
        <th style={styles.th}>{t("phone")}</th>
        <th style={styles.th}>{t("email")}</th>
      </tr>
    </thead>
    <tbody>
      {residents.map((k) => (
        <tr key={k.id}>
          <td style={styles.td}>{k.kisi}</td>
          <td style={styles.td}>{k.telefon}</td>
          <td style={styles.td}>{k.email || "-"}</td>
        </tr>
      ))}
    </tbody>
  </table>
</div>

{/* Add New Resident */}
<div style={styles.section}>
  <h3 style={styles.sectionTitle}>{t("addNewResidentTitle")}</h3>

  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
    <select
      style={styles.select}
      value={selectedKisi}
      onChange={(e) => setSelectedKisi(e.target.value)}
    >
      <option value="">{t("selectPersonRequired")}</option>
      {availablePeopleForNewResident.map((name, index) => (
        <option key={index} value={name}>
          {name}
        </option>
      ))}
    </select>

    <input
      placeholder={t("phoneRequired")}
      style={styles.select}
      value={rTelefon}
      onChange={(e) => setRTelefon(formatPhone(e.target.value))}
      maxLength={13}
    />

    <input
      placeholder={t("emailOptional")}
      style={styles.select}
      value={rEmail}
      onChange={(e) => setREmail(e.target.value)}
    />

    <button style={styles.btn} onClick={addResident}>
      {t("addResidentButton")}
    </button>
  </div>
</div>

{/* Delete Resident */}
<div style={styles.section}>
  <h3 style={styles.sectionTitle}>{t("deleteResidentTitle")}</h3>

  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
    <input
      style={styles.select}
      placeholder={t("personNamePlaceholder")}
      value={delKisi}
      onChange={(e) => setDelKisi(e.target.value)}
    />

    <input
      style={styles.select}
      placeholder={t("phone")}
      value={delTelefon}
      onChange={(e) => setDelTelefon(e.target.value)}
    />

    <button
      style={{ ...styles.btn, background: "#ffcccc" }}
      onClick={deleteResident}
    >
      {t("deleteResidentButton")}
    </button>
  </div>
</div>

{/* Vehicle Information */}
<div style={styles.section}>
  <h3 style={styles.sectionTitle}>{t("vehicleInfoTitle")}</h3>

  <table style={styles.table}>
    <thead>
      <tr>
        <th style={styles.th}>{t("person")}</th>
        <th style={styles.th}>{t("plate")}</th>
        <th style={styles.th}>{t("brand")}</th>
        <th style={styles.th}>{t("model")}</th>
        <th style={styles.th}>{t("color")}</th>
      </tr>
    </thead>
    <tbody>
      {vehicles.map((v) => (
        <tr key={v.id}>
          <td style={styles.td}>{v.kisi}</td>
          <td style={styles.td}>{v.plaka}</td>
          <td style={styles.td}>{v.marka}</td>
          <td style={styles.td}>{v.model}</td>
          <td style={styles.td}>{v.renk}</td>
        </tr>
      ))}
    </tbody>
  </table>
</div>

{/* Add New Vehicle */}
<div style={styles.section}>
  <h3 style={styles.sectionTitle}>{t("addNewVehicleTitle")}</h3>

  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
    <select
      style={styles.select}
      value={vKisi}
      onChange={(e) => setVKisi(e.target.value)}
    >
      <option value="">{t("selectPersonMandatory")}</option>
      {availablePeopleForNewVehicle.map((name, index) => (
        <option key={index} value={name}>
          {name}
        </option>
      ))}
    </select>

    <input
      style={styles.select}
      placeholder={t("vehicle_plate_placeholder")}
      value={vPlaka}
      onChange={(e) => setVPlaka(e.target.value.toUpperCase())}
    />

    <input
      style={styles.select}
      placeholder={t("vehicle_brand_placeholder")}
      value={vMarka}
      onChange={(e) => setVMarka(e.target.value)}
    />

    <input
      style={styles.select}
      placeholder={t("vehicle_model_placeholder")}
      value={vModel}
      onChange={(e) => setVModel(e.target.value)}
    />

    <input
      style={styles.select}
      placeholder={t("vehicle_color_placeholder")}
      value={vRenk}
      onChange={(e) => setVRenk(e.target.value)}
    />

    <button style={styles.btn} onClick={addVehicle}>
      {t("add_vehicle_button")}
    </button>
  </div>
</div>

{/* Delete Vehicle */}
<div style={styles.section}>
  <h3 style={styles.sectionTitle}>{t("delete_vehicle_title")}</h3>

  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
    <input
      style={styles.select}
      placeholder={t("delete_vehicle_person_placeholder")}
      value={delVKisi}
      onChange={(e) => setDelVKisi(e.target.value)}
    />

    <input
      style={styles.select}
      placeholder={t("delete_vehicle_plate_placeholder")}
      value={delVPlaka}
      onChange={(e) => setDelVPlaka(e.target.value.toUpperCase())}
    />

    <button
      style={{ ...styles.btn, background: "#ffb3b3" }}
      onClick={deleteVehicle}
    >
      {t("delete_vehicle_button")}
    </button>
  </div>
</div>




    </div>
  );
}

export default DaireBlokYonetimi;

