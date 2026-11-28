import Image from "next/image";
import AuthForm from "@/components/AuthForm";


export default function AuthScreen({ register = false }: { register?: boolean }) {
  return (
    <main className="mm-login-screen">
      <header className="mm-login-brand"><span className="mm-login-bag" aria-hidden="true" />Minimercado</header>
      <div className="mm-login-columns">
        <div className="mm-login-hero">
          <p className="mm-login-tagline">Tu próximo paso<br /> empieza aquí.</p>
          <Image className="mm-login-art" src="/login-commerce.png" width={1672} height={941}
            sizes="(max-width: 760px) 0px, 54vw" alt="" preload />
        </div>
        <AuthForm register={register} />
      </div>
      <footer className="mm-login-footer">Mini Mercado · Laboratorio 15</footer>
    </main>
  );
}
