import SideCard from "../components/SideCard";

function Login() {
    
    return (
        // Container principal com altura fixa da viewport
        <div className="relative h-screen">
            {/* Imagem de fundo */}
            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: "url('/assets/fullmetal.jpg')" }}
            />

            {/* Overlay escuro */}
            <div className="absolute inset-0 bg-black/60" />

            <div>

            </div>
            {/* Conteúdo - ocupa toda a altura e alinha o card à direita */}
            <div className="relative z-10 flex justify-end h-full">

                <div className="absolute top-8 left-8 flex items-center gap-2">
                    <h1 className="text-white text-4xl font-bold hidden sm:inline">MyAnimeQueue</h1>
                </div>

                

                <SideCard
                    title="Login"
                    buttonText="Sign in"
                    linkText="Não tem conta? Registre-se"
                    linkTo="/register"
                    fields={[
                        { name: "email", label: "Email", type: "email", placeholder: "Digite seu email" },
                        { name: "password", label: "Password", type: "password", placeholder: "Digite sua senha" }
                    ]}
                />
            </div>

        </div>
    );
}

export default Login