import React,{createContext,useContext,useState,useEffect} from 'react';
import {products} from './products';
export {products};
export const price=p=>Math.round(p.price*(100-p.discount)/100);
export const available=products.filter(p=>p.available);
export const query=new URLSearchParams(location.search);
export const url=p=>'product.html?id='+p.id;
export const total=cart=>available.reduce((s,p)=>s+price(p)*(cart[p.id]||0),0);
export function useSaved(key,initial,storage=localStorage){
  const [value,set]=useState(()=>{try{return JSON.parse(storage.getItem('otsyuda.'+key))??initial}catch{return initial}});
  useEffect(()=>{try{storage.setItem('otsyuda.'+key,JSON.stringify(value))}catch{}},[key,value,storage]);
  return [value,set];
}
const Context=createContext(null);
export const useShop=()=>useContext(Context);
export function Provider({children}){
  const [cart,setCart]=useSaved('cart',{});
  const [fav,setFav]=useSaved('favoriteIds',[]);
  const [compare,setCompare]=useSaved('compare',[]);
  const [recent,setRecent]=useSaved('recent',[]);
  const [sets,setSets]=useSaved('sets',[]);
  const [history,setHistory]=useSaved('history',[]);
  function add(items){setCart(old=>{const next={...old};for(const p of available)if(items[p.id])next[p.id]=Math.min(99,(old[p.id]||0)+items[p.id]);return next})}
  return <Context.Provider value={{cart,setCart,add,fav,setFav,compare,setCompare,recent,setRecent,sets,setSets,history,setHistory}}>{children}</Context.Provider>
}
export function Photo({p}){return <img width="480" height="320" alt={p.alt} src={'images/card-'+p.id+'-480.webp'} srcSet={'images/card-'+p.id+'-480.webp 480w, images/card-'+p.id+'-960.webp 960w'} sizes="(max-width:760px) 46vw, 40vw"/>}
export function Actions({p,comparison=false}){
 const s=useShop(), favorite=s.fav.includes(p.id), chosen=s.compare.includes(p.id);
 return <div className="shop-actions"><button className="shop-action" aria-pressed={favorite} onClick={()=>s.setFav(favorite?s.fav.filter(x=>x!==p.id):[...s.fav,p.id])}>{favorite?'♥ В избранном':'♡ В избранное'}</button>
 {p.available&&<button className="shop-action" disabled={s.cart[p.id]>=99} onClick={()=>s.add({[p.id]:1})}>В корзину{s.cart[p.id]?' · '+s.cart[p.id]:''}</button>}
 {comparison&&<button className="shop-action" disabled={!chosen&&s.compare.length>=3} aria-pressed={chosen} onClick={()=>s.setCompare(chosen?s.compare.filter(x=>x!==p.id):[...s.compare,p.id])}>{chosen?'В сравнении ✓':'Сравнить'}</button>}</div>
}
export function Grid({items,comparison}){return <div className="grid">{items.map(p=><article key={p.id}><a href={url(p)}><Photo p={p}/><h3>{p.name}</h3></a><p>{p.category} · {price(p)} ₽ {p.discount>0&&<del>{p.price} ₽</del>}</p><Actions p={p} comparison={comparison}/></article>)}</div>}

