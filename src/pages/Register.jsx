import SideCard from "../components/SideCard";

function Register() {
    return (
        // Container principal com altura fixa da viewport
        <div className="relative h-screen">
            {/* Imagem de fundo */}
            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: "url('/assets/fullmetalwallpaper.jpg')" }}
            />

            {/* Overlay escuro */}
            <div className="absolute inset-0 bg-black/60" />

            {/* Conteúdo - ocupa toda a altura e alinha o card à direita */}
            <div className="relative z-10 flex justify-end h-full">

                 <div className="absolute top-8 left-8 flex items-center gap-2">
                    <h1 className="text-white text-4xl font-bold hidden sm:inline">MyAnimeQueue</h1>
                </div>

                <SideCard
                    title="Register"
                    buttonText="Create account"
                    linkText="Já tem conta? Faça login"
                    linkTo="/"
                    fields={[
                        { name: "username", label: "Username", type: "text", placeholder: "Digite seu username" },
                        { name: "email", label: "Email", type: "email", placeholder: "Digite seu email" },
                        { name: "password", label: "Password", type: "password", placeholder: "Digite sua senha" }
                    ]}
                />
            </div>

        </div>
    );
}

export default Register