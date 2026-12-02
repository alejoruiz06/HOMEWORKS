import { useState } from "react";
type Person={id:number;name:string;amount:number;arrival:string};
const mock:Person[]=[
 {id:1,name:"Laura Gómez",amount:200000,arrival:"2026-11-30T08:10"},
 {id:2,name:"Carlos Ruiz",amount:150000,arrival:"2026-11-30T08:15"},
 {id:3,name:"María López",amount:300000,arrival:"2026-11-30T08:20"}
];
export default function App(){
 const [queue,setQueue]=useState<Person[]>(mock); const [name,setName]=useState(""); const [amount,setAmount]=useState("");
 const add=(e:React.FormEvent)=>{e.preventDefault();if(!name.trim()||Number(amount)<=0)return;const p={id:Date.now(),name,amount:Number(amount),arrival:new Date(Date.now()+Math.random()*3600000).toISOString()};setQueue([...queue,p].sort((a,b)=>a.arrival.localeCompare(b.arrival)));setName("");setAmount("");};
 const next=()=>setQueue(queue.slice(1));
 return <main className="container"><h1>Turnos del cajero</h1><p>Las personas se atienden en orden de llegada (FIFO).</p><form className="panel" onSubmit={add}><h2>Registrar persona</h2><input placeholder="Nombre" value={name} onChange={e=>setName(e.target.value)}/><input type="number" min="1" placeholder="Monto a retirar" value={amount} onChange={e=>setAmount(e.target.value)}/><button>Agregar a la cola</button></form><section className="panel"><div className="heading"><h2>Cola ({queue.length})</h2><button onClick={next} disabled={!queue.length}>Atender siguiente</button></div>{queue.length?queue.map((p,i)=><article className="item" key={p.id}><b>{i===0?"Siguiente · ":""}{p.name}</b><p>Retiro: ${p.amount.toLocaleString("es-CO")} · Llegada: {new Date(p.arrival).toLocaleString("es-CO")}</p></article>):<p>No hay personas en espera.</p>}</section></main>
}
