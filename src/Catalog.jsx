import React,{useState} from 'react';
import {products,available,price,query,useShop,Grid,url} from './store';
const moodPicks={Спокойствие:[1,5,8],Приключение:[2,4,7],Ностальгия:[3,6,1]};
function Planner(){
 const {add}=useShop(),[budget,setBudget]=useState('600'),[category,setCategory]=useState('Все'),[notice,setNotice]=useState('');
 const pool=available.filter(p=>category==='Все'||p.category===category);
 // For equal-sized sets choose the one closest to the requested budget.
 let best=[],cost=0;
 for(let mask=1;mask<(1<<pool.length);mask++){
   const list=pool.filter((_,i)=>mask&(1<<i)),amount=list.reduce((s,p)=>s+price(p),0);
   if(amount<=Number(budget)&&(list.length>best.length||(list.length===best.length&&amount>cost))){best=list;cost=amount}
 }
 return <details><summary>Подобрать набор по бюджету</summary><p>Подберём максимум разных открыток в наличии. При равном количестве выберем набор ближе к вашему бюджету.</p><label>Сумма в рублях<input type="number" min="1" value={budget} onChange={e=>{setBudget(e.target.value);setNotice('')}}/></label><label>Тематика<select value={category} onChange={e=>{setCategory(e.target.value);setNotice('')}}>{['Все','Море','Горы','Город'].map(v=><option key={v}>{v}</option>)}</select></label>
 {best.length?<><p>{best.map(p=>p.name).join(' · ')} — {cost} ₽. Остаток {Number(budget)-cost} ₽.</p><button className="btn" onClick={()=>{add(Object.fromEntries(best.map(p=>[p.id,1])));setNotice('Набор добавлен в корзину')}}>Добавить набор</button></>:<p>Для этой суммы подходящих открыток нет.</p>}<p role="status">{notice}</p></details>
}
export default function Catalog(){
 const s=useShop(),[q,Q]=useState(''),[cat,C]=useState(query.get('collection')||'Все'),[budget,B]=useState(''),[sort,S]=useState(''),[fav,F]=useState(query.get('saved')==='1'),[inStock,I]=useState(false),[mood,M]=useState('');
 const list=products.filter(p=>p.name.toLowerCase().includes(q.trim().toLowerCase())&&(cat==='Все'||p.category===cat)&&(!budget||price(p)<=+budget)&&(!fav||s.fav.includes(p.id))&&(!inStock||p.available));
 if(sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name,'ru'));if(sort==='asc'||sort==='desc')list.sort((a,b)=>(price(a)-price(b))*(sort==='asc'?1:-1));
 const selected=products.filter(p=>s.compare.includes(p.id));
 return <main className="wrap"><h1>Каталог открыток</h1><Planner/><section className="mood-picker"><h2>Подобрать по настроению</h2><label>Какое настроение хочется передать?<select value={mood} onChange={e=>M(e.target.value)}><option value="">Выберите настроение</option>{Object.keys(moodPicks).map(v=><option key={v}>{v}</option>)}</select></label>{mood&&<><p>Подойдут эти открытки:</p><Grid items={moodPicks[mood].map(id=>available.find(p=>p.id===id)).filter(Boolean)}/></>}</section><section className="filters"><label>Поиск<input type="search" value={q} onChange={e=>Q(e.target.value)}/></label><label>Коллекция<select value={cat} onChange={e=>C(e.target.value)}>{['Все','Море','Горы','Город'].map(v=><option key={v}>{v}</option>)}</select></label><label>Бюджет<select value={budget} onChange={e=>B(e.target.value)}><option value="">Любая цена</option>{[180,200,230].map(n=><option key={n} value={n}>До {n} ₽</option>)}</select></label><label>Сортировка<select value={sort} onChange={e=>S(e.target.value)}><option value="">По коллекции</option><option value="asc">Сначала дешевле</option><option value="desc">Сначала дороже</option><option value="name">По названию</option></select></label><label className="only-saved"><input type="checkbox" checked={fav} onChange={e=>F(e.target.checked)}/>Только избранные</label><label className="only-saved"><input type="checkbox" checked={inStock} onChange={e=>I(e.target.checked)}/>Только в наличии</label></section>
 {!!selected.length&&<section><h2>Сравнение</h2><div className="compare-scroll"><table><tbody>{[['Открытка',p=><a href={url(p)}>{p.name}</a>],['Цена',p=>price(p)+' ₽'],['Коллекция',p=>p.category],['Скидка',p=>p.discount+'%'],['Наличие',p=>p.available?'В наличии':'Тираж закончился'],['Выбор',p=><button onClick={()=>s.setCompare(s.compare.filter(x=>x!==p.id))}>Убрать</button>]].map(([k,fn])=><tr key={k}><th>{k}</th>{selected.map(p=><td key={p.id}>{fn(p)}</td>)}</tr>)}</tbody></table></div></section>}
 <p role="status">{list.length?'Найдено: '+list.length:'Ничего не найдено. Измените фильтры.'}</p><Grid items={list} comparison/>{!!s.recent.length&&<section><h2>Недавно смотрели</h2><Grid items={s.recent.map(id=>products.find(p=>p.id===id)).filter(Boolean)}/></section>}</main>
}

