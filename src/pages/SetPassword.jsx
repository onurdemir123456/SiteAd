import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import supabase from "../helper/supabaseClient";

export default function SetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  // 🔥 PROFILE AUTO CREATE
  async function ensureProfileExists(user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();

    if (!profile) {
      const { error: insertError } = await supabase
        .from("profiles")
        .insert([
          {
            id: user.id,
            username: "new_user",
            role: "user",
          },
        ]);

      if (insertError) {
        console.log("Profile create error:", insertError);
      } else {
        console.log("Profile auto-created ✅");
      }
    }
  }

  // 🔥 AUTH & SESSION
  useEffect(() => {
    const handleAuth = async () => {
      const { data, error } =
        await supabase.auth.exchangeCodeForSession();

      console.log("exchange result:", data, error);

      if (error) {
        console.log("exchange error:", error);
      }

      let session = data?.session;

      if (!session) {
        const { data: sessionData } =
          await supabase.auth.getSession();

        session = sessionData.session;

        if (!session) {
          alert("Link geçersiz veya süresi dolmuş");
          setLoading(false);
          return;
        }
      }

      // 🔥 PROFILE KONTROLÜ
      await ensureProfileExists(session.user);

      setLoading(false);
    };

    handleAuth();
  }, []);

  // 🔥 PASSWORD SET
  async function handleSetPassword() {
    if (password.length < 6) {
      alert("Şifre en az 6 karakter olmalı");
      return;
    }

    if (password !== confirmPassword) {
      alert("Şifreler eşleşmiyor");
      return;
    }

    setSaving(true);

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      alert(error.message);
      setSaving(false);
      return;
    }

    alert("Hesap başarıyla oluşturuldu 🎉");
    navigate("/dashboard");
  }

  if (loading)
    return <p style={{ textAlign: "center" }}>Yükleniyor...</p>;

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>🎉 Hesap Aktivasyonu</h2>
        <p style={styles.subtitle}>
          Hesabınızı kullanmak için bir şifre belirleyin
        </p>

        <input
          type="password"
          placeholder="Şifre"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={styles.input}
        />

        <input
          type="password"
          placeholder="Şifre tekrar"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          style={styles.input}
        />

        <button
          onClick={handleSetPassword}
          style={styles.button}
          disabled={saving}
        >
          {saving ? "Kaydediliyor..." : "Hesabı Aktifleştir"}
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
    marginBottom: "15px",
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
