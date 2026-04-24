import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import Button from "../components/Button";
import Card from "../components/Card";
import { FormInput, FormSelect } from "../components/FormInput";
import { roleOptions } from "../data/mockData";

const initialRegister = {
  name: "",
  email: "",
  password: "",
  role: "Consumer",
};

export default function AuthPage({ mode, onLogin, onRegister, setMode }) {
  const [loginForm, setLoginForm] = useState({ email: "consumer@ccms.com", password: "demo123" });
  const [registerForm, setRegisterForm] = useState(initialRegister);

  return (
    <div className="grid min-h-screen overflow-hidden lg:grid-cols-[1.15fr_0.85fr]">
      <div className="relative hidden bg-slate-950 p-12 text-white lg:block">
        <div className="absolute inset-0 bg-grid bg-[size:22px_22px] opacity-20" />
        <div className="relative flex h-full flex-col justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-white/10 p-3">
              <ShieldCheck size={22} />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-sky-200">Consumer Complaint</p>
              <h1 className="text-2xl font-extrabold">Management System</h1>
            </div>
          </div>

          <div className="max-w-xl">
            <p className="text-sm uppercase tracking-[0.36em] text-sky-300">Resolution Intelligence</p>
            <h2 className="mt-4 text-6xl font-extrabold leading-tight">
              Turn complaint operations into a <span className="text-gradient">clear, traceable workflow</span>.
            </h2>
            <p className="mt-6 text-lg text-slate-300">
              A modern SaaS-style control room for consumers, admins, and authorities with tracking, analytics, escalation, and clean complaint lifecycles.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              { value: "1.2k", label: "Monthly Cases" },
              { value: "86%", label: "Resolved On Time" },
              { value: "24/7", label: "Escalation Queue" },
            ].map((item) => (
              <div key={item.label} className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5 backdrop-blur">
                <p className="text-3xl font-bold">{item.value}</p>
                <p className="mt-2 text-sm text-slate-300">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-5 sm:p-8">
        <Card className="w-full max-w-xl rounded-[2.25rem] p-8">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">{mode === "login" ? "Secure Access" : "Create Access"}</p>
            <h2 className="mt-2 text-3xl font-extrabold">
              {mode === "login" ? "Sign in to the CCMS portal" : "Register a new CCMS profile"}
            </h2>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Demo accounts: `consumer@ccms.com`, `admin@ccms.com`, `authority@ccms.com` with password `demo123`.
            </p>
          </div>

          {mode === "login" ? (
            <form
              className="space-y-5"
              onSubmit={(event) => {
                event.preventDefault();
                onLogin(loginForm);
              }}
            >
              <FormInput
                label="Email Address"
                type="email"
                value={loginForm.email}
                onChange={(e) => setLoginForm((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="name@company.com"
              />
              <FormInput
                label="Password"
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
                placeholder="Enter password"
              />
              <Button className="w-full py-3">Login</Button>
            </form>
          ) : (
            <form
              className="space-y-5"
              onSubmit={(event) => {
                event.preventDefault();
                onRegister(registerForm);
                setRegisterForm(initialRegister);
              }}
            >
              <FormInput
                label="Full Name"
                value={registerForm.name}
                onChange={(e) => setRegisterForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Enter full name"
              />
              <FormInput
                label="Email Address"
                type="email"
                value={registerForm.email}
                onChange={(e) => setRegisterForm((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="name@company.com"
              />
              <FormInput
                label="Password"
                type="password"
                value={registerForm.password}
                onChange={(e) => setRegisterForm((prev) => ({ ...prev, password: e.target.value }))}
                placeholder="Create password"
              />
              <FormSelect
                label="Role"
                options={roleOptions}
                value={registerForm.role}
                onChange={(e) => setRegisterForm((prev) => ({ ...prev, role: e.target.value }))}
              />
              <Button className="w-full py-3">Create Account</Button>
            </form>
          )}

          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <span>{mode === "login" ? "Need an account?" : "Already registered?"}</span>
            <button
              type="button"
              onClick={() => setMode(mode === "login" ? "register" : "login")}
              className="font-semibold text-sky-500"
            >
              {mode === "login" ? "Register" : "Login"}
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
