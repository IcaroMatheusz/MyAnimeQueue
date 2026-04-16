// ProfileEdit.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../services/supabase";

function ProfileEdit() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true); // Estado para skeleton
  const [message, setMessage] = useState({ type: "", text: "" });
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    avatarFile: null,
    avatarUrl: "",
  });

  useEffect(() => {
    const fetchUserAndProfile = async () => {
      setIsLoadingProfile(true);
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      
      if (userError || !user) {
        setMessage({ type: "error", text: "Usuário não autenticado" });
        setIsLoadingProfile(false);
        return;
      }
      
      setUser(user);
      setFormData((prev) => ({ ...prev, email: user.email }));

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("username, pfp")
        .eq("id", user.id)
        .maybeSingle();

      if (!profileError && profile) {
        setFormData((prev) => ({
          ...prev,
          username: profile.username || "",
          avatarUrl: profile.pfp || "",
        }));
      } else {
        const defaultUsername = user.email?.split("@")[0] || "Usuário";
        const { error: insertError } = await supabase
          .from("profiles")
          .insert([{ id: user.id, username: defaultUsername, pfp: "" }]);
        if (!insertError) {
          setFormData((prev) => ({ ...prev, username: defaultUsername }));
        }
      }
      setIsLoadingProfile(false);
    };

    fetchUserAndProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, avatarFile: file, avatarUrl: URL.createObjectURL(file) });
    }
  };

  const uploadAvatar = async (userId, file) => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${userId}-${Date.now()}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabase.storage.from("avatars").getPublicUrl(filePath);
    return publicUrlData.publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();
      if (!currentUser) throw new Error("Usuário não encontrado");

      let newAvatarUrl = formData.avatarUrl;
      if (formData.avatarFile) {
        newAvatarUrl = await uploadAvatar(currentUser.id, formData.avatarFile);
      }

      const updates = {
        username: formData.username,
        pfp: newAvatarUrl,
        updated_at: new Date(),
      };
      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({ id: currentUser.id, ...updates }, { onConflict: "id" });

      if (profileError) throw profileError;

      if (formData.email !== currentUser.email) {
        const { error: emailError } = await supabase.auth.updateUser({
          email: formData.email,
        });
        if (emailError) throw emailError;
        setMessage({ type: "info", text: "E-mail atualizado! Verifique seu novo e-mail para confirmar." });
      }

      if (formData.password) {
        if (formData.password !== formData.confirmPassword) {
          throw new Error("Senhas não conferem");
        }
        const { error: passError } = await supabase.auth.updateUser({
          password: formData.password,
        });
        if (passError) throw passError;
        setMessage({ type: "success", text: "Senha atualizada com sucesso!" });
      }

      setMessage({ type: "success", text: "Perfil atualizado com sucesso!" });
      setTimeout(() => navigate("/home"), 2000);
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  };

  // Skeleton loading enquanto carrega o perfil
  if (isLoadingProfile) {
    return (
      <div className="relative min-h-screen bg-base-200 overflow-auto">
        <div
          className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-30"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1578632767115-351597cf47d7?q=80&w=2070')",
          }}
        />
        <div className="fixed inset-0 z-0 bg-black/60" />
        <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
          <div className="max-w-2xl w-full">
            <div className="card bg-base-100/90 backdrop-blur-md shadow-2xl border border-white/20">
              <div className="card-body p-6 md:p-8 space-y-6">
                {/* Título skeleton */}
                <div className="flex flex-col items-center gap-2">
                  <div className="skeleton h-8 w-48"></div>
                  <div className="skeleton h-4 w-64"></div>
                </div>

                {/* Avatar skeleton */}
                <div className="form-control">
                  <div className="skeleton h-6 w-32 mb-2"></div>
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="skeleton w-24 h-24 rounded-full"></div>
                    <div className="skeleton h-12 w-full max-w-xs"></div>
                  </div>
                </div>

                {/* Campos skeleton */}
                <div className="space-y-4">
                  <div className="form-control">
                    <div className="skeleton h-6 w-40 mb-2"></div>
                    <div className="skeleton h-12 w-full"></div>
                  </div>
                  <div className="form-control">
                    <div className="skeleton h-6 w-32 mb-2"></div>
                    <div className="skeleton h-12 w-full"></div>
                  </div>
                  <div className="form-control">
                    <div className="skeleton h-6 w-40 mb-2"></div>
                    <div className="skeleton h-12 w-full"></div>
                  </div>
                  <div className="form-control">
                    <div className="skeleton h-6 w-48 mb-2"></div>
                    <div className="skeleton h-12 w-full"></div>
                  </div>
                </div>

                {/* Botões skeleton */}
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <div className="skeleton h-12 flex-1"></div>
                  <div className="skeleton h-12 flex-1"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-base-200 overflow-auto">
      {/* Imagem de fundo estilo anime com overlay escuro */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-30"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1578632767115-351597cf47d7?q=80&w=2070')",
        }}
      />
      <div className="fixed inset-0 z-0 bg-black/60" />

      {/* Conteúdo principal animado */}
      <div className="relative z-10 flex items-center justify-center min-h-screen p-4 animate-fadeIn">
        <div className="max-w-2xl w-full animate-slideUp">
          <div className="card bg-base-100/90 backdrop-blur-md shadow-2xl border border-white/20 transition-all duration-300 hover:shadow-primary/20">
            <div className="card-body p-6 md:p-8">
              <h2 className="card-title text-3xl font-bold text-center justify-center mb-2 text-primary">
                Editar Perfil
              </h2>
              <p className="text-center text-base-content/70 mb-6">
                Atualize suas informações pessoais
              </p>

              {message.text && (
                <div
                  className={`alert ${
                    message.type === "error"
                      ? "alert-error"
                      : message.type === "success"
                      ? "alert-success"
                      : "alert-info"
                  } mb-6 shadow-lg animate-pulse`}
                >
                  <span>{message.text}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Avatar */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold text-base m-2">Foto de perfil</span>
                  </label>
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="avatar group cursor-pointer" onClick={() => document.getElementById('avatar-input').click()}>
                      <div className="w-24 rounded-full ring ring-primary ring-offset-2 ring-offset-base-100 transition-transform duration-300 group-hover:scale-105">
                        <img
                          src={
                            formData.avatarUrl ||
                            `https://api.dicebear.com/7.x/initials/svg?seed=${formData.username || "Perfil"}`
                          }
                          alt="Avatar"
                          className="object-cover"
                        />
                      </div>
                    </div>
                    <input
                      id="avatar-input"
                      type="file"
                      accept="image/*"
                      className="file-input file-input-bordered file-input-primary w-full max-w-xs transition-all duration-200 hover:file-input-secondary"
                      onChange={handleFileChange}
                    />
                  </div>
                </div>

                {/* Username */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold text-base">Nome de usuário</span>
                  </label>
                  <input
                    type="text"
                    name="username"
                    placeholder="Seu nome de usuário"
                    value={formData.username}
                    onChange={handleChange}
                    className="input input-bordered input-primary w-full transition-all duration-200 focus:shadow-lg focus:shadow-primary/20"
                    required
                  />
                </div>

                {/* Email */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold text-base">E-mail</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder="seu@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="input input-bordered input-primary w-full transition-all duration-200 focus:shadow-lg focus:shadow-primary/20"
                    required
                  />
                </div>

                {/* Nova senha */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold text-base">Nova senha</span>
                    <span className="label-text-alt text-base-content/50">(deixe em branco para manter)</span>
                  </label>
                  <input
                    type="password"
                    name="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    className="input input-bordered input-primary w-full transition-all duration-200 focus:shadow-lg focus:shadow-primary/20"
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold text-base">Confirmar nova senha</span>
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="input input-bordered input-primary w-full transition-all duration-200 focus:shadow-lg focus:shadow-primary/20"
                  />
                </div>

                {/* Botões */}
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <button
                    type="submit"
                    className="btn btn-primary flex-1 gap-2 transition-all duration-300 hover:scale-105 hover:shadow-lg"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="loading loading-spinner loading-sm"></span>
                        Salvando...
                      </>
                    ) : (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        Salvar alterações
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/home")}
                    className="btn btn-outline flex-1 gap-2 transition-all duration-300 hover:scale-105"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfileEdit;