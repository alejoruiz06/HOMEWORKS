import {useState} from "react";
type Menu={title:string;link:string;component:string;children:Menu[]};
const menus:Menu[]=[
 {title:"Inicio",link:"/",component:"HomePage",children:[]},
 {title:"Académico",link:"#",component:"AcademicPage",children:[
  {title:"Materias",link:"/materias",component:"SubjectsPage",children:[]},
  {title:"Notas",link:"/notas",component:"GradesPage",children:[]},
  {title:"Horarios",link:"/horarios",component:"SchedulePage",children:[]}
 ]},
 {title:"Deportes",link:"#",component:"SportsPage",children:[
  {title:"Equipos",link:"/equipos",component:"TeamsPage",children:[]},
  {title:"Torneos",link:"/torneos",component:"TournamentsPage",children:[]}
 ]}
];
function MenuItem({item,level=0}:{item:Menu;level?:number}){const [open,setOpen]=useState(false);return <div style={{marginLeft:level*18}}><button className="menuButton" onClick={()=>item.children.length?setOpen(!open):undefined}>{item.children.length?(open?"▾ ":"▸ "):"• "}{item.title}</button>{open&&item.children.map(child=><MenuItem key={child.title} item={child} level={level+1}/>)}</div>}
function printTree(items:Menu[],level=0):string[]{return items.flatMap(i=>[`${"— ".repeat(level)}${i.title} (${i.link} · ${i.component})`,...printTree(i.children,level+1)])}
export default function App(){return <main className="container"><h1>Menú lateral con árbol N-ario</h1><div className="layout"><aside className="sidebar"><h2>Menú</h2>{menus.map(m=><MenuItem key={m.title} item={m}/>)}</aside><section className="panel"><h2>Estructura del árbol</h2><p>Cada opción puede tener varios submenús.</p>{printTree(menus).map((line,i)=><p key={i}>{line}</p>)}</section></div></main>}
