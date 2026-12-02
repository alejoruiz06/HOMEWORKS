import { useState } from "react";
type Book = { name:string; isbn:string; author:string; editorial:string };
const initial:Book[] = [
 {name:"Cien años de soledad",isbn:"9780307474728",author:"Gabriel García Márquez",editorial:"Diana"},
 {name:"El principito",isbn:"9780156012195",author:"Antoine de Saint-Exupéry",editorial:"Reynal"}
];
export default function App(){
 const [books,setBooks]=useState<Book[]>(initial);
 const [form,setForm]=useState<Book>({name:"",isbn:"",author:"",editorial:""});
 const add=(e:React.FormEvent)=>{e.preventDefault(); if(!form.name||!form.isbn||!form.author||!form.editorial)return; setBooks([form,...books]); setForm({name:"",isbn:"",author:"",editorial:""});};
 const remove=()=>setBooks(books.slice(1));
 return <main className="container"><h1>Pila de libros</h1><p>Último libro agregado: primero en salir (LIFO).</p>
 <form onSubmit={add} className="panel"><h2>Agregar libro</h2>{(["name","isbn","author","editorial"] as const).map(k=><input key={k} placeholder={{name:"Nombre",isbn:"ISBN",author:"Autor",editorial:"Editorial"}[k]} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} />)}<button>Agregar a la pila</button></form>
 <section className="panel"><div className="heading"><h2>Libros en la pila ({books.length})</h2><button onClick={remove} disabled={!books.length}>Retirar último</button></div>{books.length?books.map((b,i)=><article className="item" key={b.isbn+i}><b>{i===0?"Cima · ":""}{b.name}</b><p>ISBN: {b.isbn} · Autor: {b.author} · Editorial: {b.editorial}</p></article>):<p>La pila está vacía.</p>}</section></main>
}
