import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../services/supabase";

function SideCard({ title, fields, buttonText, linkText, linkTo }) {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const isFormValid =
    formData.email?.trim() !== "" &&
    formData.password?.trim() !== "";

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit() {
    setLoading(true);

    try {
      const { email, password } = formData;

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setAuthError(error.message);
        return;
      }

      navigate("/home");

    } finally {
      setLoading(false);
    }
  }

  async function handleRegister() {
    setLoading(true);

    try {
      const { email, password } = formData;

      const { error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        setAuthError(error.message);
        return;
      }

      alert("Conta criada!");
      navigate("/");

    } finally {
      setLoading(false);
    }

    await supabase.from("profiles").insert([
      {
        id: data.user.id,
        username: formData.username,
      },
    ]);
  }

  return (
    <div className="w-96 bg-gray-800 p-8 shadow-2xl flex flex-col justify-center">

      <h1 className="text-3xl font-bold text-white text-center mb-8 bg-gray-900/80 rounded-xl py-3">
        {title}
      </h1>

      <div className="flex flex-col gap-4">

        {fields.map((field, index) => (
          <div key={index}>
            <label className="text-gray-300 text-sm block mb-1">
              {field.label}
            </label>
            <input
              type={field.type}
              name={field.name}
              placeholder={field.placeholder}
              onChange={handleChange}
              className="w-full p-2 rounded-lg bg-gray-700 text-white"
            />
          </div>
        ))}

        <div>
          <h3
            className="text-blue-500 cursor-pointer hover:underline"
            onClick={() => navigate(linkTo)}
          >
            {linkText}
          </h3>
        </div>


        {authError && (
          <p className="text-red-500 text-sm">
            {authError}
          </p>
        )}

        <button
          onClick={title === "Login" ? handleSubmit : handleRegister}
          className="btn btn-primary w-full mt-4"
          disabled={!isFormValid || loading}
        >
          {loading ? "Carregando..." : buttonText}
        </button>

      </div>
    </div>
  );
}

export default SideCard;