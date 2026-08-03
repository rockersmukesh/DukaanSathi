"use client";

import { FormEvent, useState } from "react";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export default function LoginPage() {
  const [email, setEmail] = useState("owner@dukaansathi.in");
  const [password, setPassword] = useState("welcome123");
  const [error, setError] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault(); setError("");
    try {
      const response = await fetch(`${apiUrl}/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      if (!response.ok) throw new Error();
      const data = await response.json(); localStorage.setItem("dukaansathi_token", data.access_token); window.location.href = "/";
    } catch { setError("We couldn’t sign you in. Check your details and try again."); }
  }
  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",background:"#f8f7f4",padding:20}}><form onSubmit={submit} style={{width:"min(100%,390px)",background:"#fffefd",border:"1px solid #e9e5de",borderRadius:14,padding:32,boxShadow:"0 12px 36px rgba(53,43,31,.08)"}}><div style={{fontFamily:"Fraunces,serif",fontSize:30,fontWeight:600,color:"#292723",marginBottom:8}}>Welcome back</div><p style={{color:"#7b7872",margin:"0 0 25px"}}>Sign in to your DukaanSathi workspace.</p><label style={{display:"block",fontSize:12,fontWeight:700,marginBottom:6}}>Email</label><input value={email} onChange={e=>setEmail(e.target.value)} type="email" style={{width:"100%",padding:12,border:"1px solid #ded9d1",borderRadius:7,marginBottom:16}}/><label style={{display:"block",fontSize:12,fontWeight:700,marginBottom:6}}>Password</label><input value={password} onChange={e=>setPassword(e.target.value)} type="password" style={{width:"100%",padding:12,border:"1px solid #ded9d1",borderRadius:7,marginBottom:12}}/>{error && <p style={{color:"#c75648",fontSize:12}}>{error}</p>}<button style={{width:"100%",border:0,borderRadius:7,padding:12,background:"#ca6b34",color:"white",fontWeight:700,cursor:"pointer"}}>Sign in</button><p style={{fontSize:11,color:"#98938c",marginTop:16}}>Demo: owner@dukaansathi.in / welcome123</p></form></main>;
}
