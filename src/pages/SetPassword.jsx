import { useEffect, useState } from "react";
import supabase from "../helper/supabaseClient";

export default function SetPassword() {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  async function handleAuth() {
    const { error } = await supabase.auth.exchangeCodeForSession();

    const { data } = await supabase.auth.getSession();

    if (!data.session) {
      alert("Link geçersiz veya süresi dolmuş");
    }

    setLoading(false);
  }

  handleAuth();
}, []);



  async function handleSetPassword() {
    if (password.length < 6) {
      alert("Şifre en az 6 karakter olmalı");
      return;
    }

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      alert(error.message);
      return;
    }

    alert("Şifre başarıyla oluşturuldu");
  }

  if (loading) return <p style={{ textAlign: "center" }}>Yükleniyor...</p>;

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>🔐 Şifre Oluştur</h2>
        <p style={styles.subtitle}>
          Hesabını kullanabilmek için yeni bir şifre belirle
        </p>

        <input
          type="password"
          placeholder="Yeni şifre"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={styles.input}
        />

        <button onClick={handleSetPassword} style={styles.button}>
          Kaydet
        </button>
      </div>
    </div>
  );
}
const styles = {
  page: {
    height: "100vh",
    width: "100%",
    backgroundImage:
      "url('https://images.unsplash.com/photo-1521791136064-7986c2920216')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    background: "rgba(255,255,255,0.95)",
    padding: "40px",
    borderRadius: "12px",
    width: "100%",
    maxWidth: "400px",
    boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
    textAlign: "center",
  },
  title: {
    marginBottom: "10px",
  },
  subtitle: {
    fontSize: "14px",
    color: "#555",
    marginBottom: "25px",
  },
  input: {
    width: "100%",
    padding: "12px",
    fontSize: "16px",
    marginBottom: "20px",
    borderRadius: "8px",
    border: "1px solid #ccc",
  },
  button: {
    width: "100%",
    padding: "12px",
    fontSize: "16px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#4f46e5",
    color: "#fff",
    cursor: "pointer",
  },
};