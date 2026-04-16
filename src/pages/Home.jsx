// Home.jsx
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "../services/supabase";
import AnimeList from "../components/AnimeList";

function Home() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [animes, setAnimes] = useState([])
  const [userData, setUserData] = useState({
    username: "",
    avatar: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      // 1. Tenta carregar do cache local primeiro (para exibir instantaneamente)
      const cached = localStorage.getItem("userProfile");
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          setUserData(parsed);
          // Não setamos loading false ainda, pois vamos atualizar em background
        } catch (e) { }
      }

      // 2. Busca dados atualizados do Supabase
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        console.error("Erro ao obter usuário:", userError);
        setLoading(false);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("username, pfp")
        .eq("id", user.id)
        .maybeSingle();

      let username = user.email?.split("@")[0] || "Usuário";
      let avatar = `https://api.dicebear.com/7.x/initials/svg?seed=${username}`;

      if (!profileError && profile) {
        username = profile.username || username;
        avatar = profile.pfp || avatar;
      }

      const newUserData = { username, avatar };
      setUserData(newUserData);
      localStorage.setItem("userProfile", JSON.stringify(newUserData));
      setLoading(false);
    };

    fetchProfile();
  }, []);

  //useEffect que vai consumir a api do jinkan
  useEffect(() => {
    async function fetchAnimes() {
      try {
        const resp = await fetch("https://api.jikan.moe/v4/seasons/now?sfw")
        const result = await resp.json()
        setAnimes(result.data)
      } catch (error) {
        console.log(error)
      }
    }

    fetchAnimes()
  }, [])


  const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("userProfile"); // limpa cache ao sair
    navigate("/");
  };

  return (
    <div className="relative min-h-screen bg-base-200">
      {/* Fundo anime escuro */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-30"
        style={{
          backgroundImage:
            "url(''/assets/home.jpg'')",
        }}
      />
      <div className="fixed inset-0 z-0 bg-black/60" />

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Navbar */}
        <div className="navbar bg-base-100 shadow-lg">
          <div className="flex-1">
            <a className="btn btn-ghost text-xl normal-case text-primary font-bold">
              MyAnimeQueue
            </a>
          </div>

          <div className="flex-none gap-2">
            {/* Avatar com skeleton loading */}
            <button
              onClick={() => navigate("/profile-edit")}
              className="btn btn-ghost btn-circle avatar"
              disabled={loading}
            >
              <div className="w-10 rounded-full">
                {loading ? (
                  <div className="skeleton w-10 h-10 rounded-full"></div>
                ) : (
                  <img src={userData.avatar} alt={userData.username} />
                )}
              </div>
            </button>

            <button onClick={handleLogout} className="btn btn-outline btn-error m-1.5">
              Logout
            </button>
          </div>
        </div>

        {/* Conteúdo central (sem alterações) */}
        <div className="grow flex justify-center p-6">
          <div className="w-full max-w-6xl">
            <AnimeList animes={animes} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;