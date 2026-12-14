import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Index,Guide,Studio,Contacts,Collections,Footer} from './Pages';
import Catalog from './Catalog';
import Order,{compose} from './Order';
import {Provider,useShop,useSaved,Grid,Photo,Actions,available,products,price,url,query} from './store';
import './css/style.css';
import './css/responsive.css';
import './shop.css';
const page=location.pathname.split('/').pop()?.replace('.html','')||'index';
function Header(){
 const s=useShop(),[open,O]=useState(false),[theme,T]=useSaved('kr5.theme',matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
 useEffect(()=>{document.documentElement.dataset.theme=theme},[theme]);
 return <header><div className="wrap bar"><a className="brand" href="index.html">Отсюда<span>✳</span></a><button type="button" className="mobile-menu" aria-expanded={open} aria-controls="site-nav" onClick={()=>O(!open)}>{open?'Закрыть меню':'Меню'}</button><nav id="site-nav" onKeyDown={e=>{if(e.key==='Escape'){O(false);document.querySelector('.mobile-menu').focus()}}}>{[['index','Главная'],['catalog','Каталог'],['collections','Коллекции'],['order','Заявка'],['contacts','Контакты']].map(([key,title])=><a key={key} href={key+'.html'} aria-current={page===key?'page':undefined}>{title}</a>)}<a href="catalog.html?saved=1">Избранное {s.fav.length}</a><a href="order.html?cart=1">Корзина {Object.values(s.cart).reduce((a,b)=>a+b,0)}</a><button className="theme-toggle" aria-pressed={theme==='dark'} onClick={()=>T(theme==='dark'?'light':'dark')}>Тёмная тема</button></nav></div></header>
}
function Product(){
 const p=products.find(x=>x.id===Number(query.get('id')??1)),s=useShop(),dialog=useRef(null),[zoom,Z]=useState(false),[flipped,F]=useState(false),[gift,G]=useSaved('giftNote','',sessionStorage);
 useEffect(()=>{if(!p)return;s.setRecent(ids=>[p.id,...ids.filter(x=>x!==p.id)].slice(0,4));document.title=p.name+' · Отсюда';document.querySelector('meta[name=description]').content=p.name+' · '+p.category+'. Матовая открытка 10 × 15 см. Цена '+price(p)+' ₽.'},[p]);
 if(!p)return <main className="wrap"><h1>Открытка не найдена</h1><a href="catalog.html">В каталог</a></main>;
 return <main className="wrap"><a href="catalog.html">← Каталог</a><section className="detail"><div className="postcard-view"><button type="button" className="flip-toggle" aria-pressed={flipped} onClick={()=>F(!flipped)}>{flipped?'Показать рисунок':'Посмотреть оборот'}</button><div className={'postcard-flip'+(flipped?' is-flipped':'')}><div className="postcard-flip-inner"><div className="postcard-face postcard-front" aria-hidden={flipped}><button type="button" className="preview-button" tabIndex={flipped?-1:0} onClick={()=>{Z(false);dialog.current.showModal()}}><Photo p={p}/><span>Рассмотреть открытку</span></button></div><div className="postcard-face postcard-back" aria-hidden={!flipped}><div><span>Место для письма</span><p>{gift||'Здесь появится ваша подпись'}</p></div><div className="postcard-address"><span>Кому и куда</span><i/><i/><i/></div></div></div></div>{flipped&&<><label>Подпись на открытке<textarea maxLength={220} value={gift} onChange={e=>G(e.target.value)}/></label><small>{gift.length} / 220</small></>}</div><div><h1>{p.name}</h1><p>{p.category} · 10 × 15 см · Матовая бумага, 300 г/м²</p><p>{price(p)} ₽ {p.discount>0&&<del>{p.price} ₽</del>}</p><p>{p.available?'В наличии':'Тираж закончился'}</p>{p.available&&<a className="btn" href={'order.html?id='+p.id}>Оформить заявку</a>}<Actions p={p}/></div></section><h2>Из этой коллекции</h2><Grid items={products.filter(v=>v.category===p.category&&v!==p)}/><dialog ref={dialog} className="art-preview" aria-label={p.name}><button onClick={()=>Z(!zoom)}>{zoom?'Уменьшить':'Увеличить'}</button><button onClick={()=>dialog.current.close()}>Закрыть</button><div className={'art-viewport '+(zoom?'zoomed':'')}><img alt={p.alt} src={'images/card-'+p.id+'-960.webp'}/></div></dialog></main>
}
function App(){
 const [map,M]=useState(false),Screen={index:Index,contacts:Contacts,studio:Studio,guide:Guide,collections:Collections,order:Order,catalog:Catalog,product:Product}[page]||Index;
 function contact(e){e.preventDefault();const data=new FormData(e.target);compose('Вопрос о мастерской',[data.get('customer'),data.get('email'),data.get('message')].join('\n'))}
 return <><Header/><Screen map={map} toggleMap={()=>M(!map)} contact={contact} featured={<Grid items={products.slice(0,3)}/>} surprise={()=>location.assign(url(available[Math.floor(Math.random()*available.length)]))}/><Footer/></>
}
createRoot(document.getElementById('root')).render(<Provider><App/></Provider>);

