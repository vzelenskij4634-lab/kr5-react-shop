import React,{useState} from 'react';
import {useShop,available,products,total,price,query,useSaved,url} from './store';
export const mail='vzelenskij4634@gmail.com';
export function compose(subject,body){location.href='mailto:'+mail+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)}
const labels={name:'Имя',email:'Электронная почта',phone:'Телефон',date:'Удобная дата связи',comment:'Комментарий'};
const noteTemplates=[
 ['Привет из поездки','Привет! Сегодня увидел(а) это место и сразу подумал(а) о тебе. Скоро расскажу всё при встрече.'],
 ['Тёплое пожелание','Пусть в твоих днях будет больше солнца, новых дорог и приятных открытий. Обнимаю!'],
 ['До скорой встречи','Отправляю тебе кусочек своего путешествия. Очень жду нашей следующей встречи!']
];
export default function Order(){
 const s=useShop(),cartMode=query.has('cart'),[draft,D]=useSaved('kr5.order.'+(query.get('id')||'default'),{},sessionStorage);
 const item=available.find(p=>p.id===Number(draft.item||query.get('id')))||available[0];
 const items=cartMode?s.cart:{[item.id]:Number(draft.qty??1)},chosen=available.filter(p=>items[p.id]>0);
 const [name,N]=useState(''),[message,M]=useState('');
 const [gift,G]=useSaved('giftNote','',sessionStorage);
 const edit=(key,value)=>D({...draft,[key]:value});
 function submit(e){
  e.preventDefault();
  const lines=chosen.map(p=>p.name+' — '+items[p.id]+' × '+price(p)+' ₽');
  const body=[...lines,'Итого: '+total(items)+' ₽',...Object.entries(labels).filter(([k])=>draft[k]).map(([k,v])=>v+': '+draft[k]),gift&&'Подпись на открытке: '+gift].filter(Boolean).join('\n');
  s.setHistory([{id:crypto.randomUUID(),date:new Date().toISOString(),items:{...items},sum:total(items)},...s.history].slice(0,20));
  M('Заявка подготовлена. Отправьте письмо в почтовом приложении.');compose('Заявка на открытки',body)
 }
 function repeat(items){s.add(items);M('Открытки добавлены в корзину.')}
 const details=items=>available.filter(p=>items[p.id]).map(p=>p.name+' × '+items[p.id]).join(', ');
 return <main className="wrap"><h1>{cartMode?'Корзина':'Заявка на заказ'}</h1><a href="guide.html">Как заказать</a>
 {cartMode&&<section>{chosen.map(p=><div className="basket-row" key={p.id}><a href={url(p)}>{p.name}</a><span>{price(p)} ₽ за шт.</span><button aria-label={'Убрать одну: '+p.name} onClick={()=>s.setCart({...s.cart,[p.id]:items[p.id]-1})}>−</button>{items[p.id]} шт.<button disabled={items[p.id]>=99} aria-label={'Добавить одну: '+p.name} onClick={()=>s.add({[p.id]:1})}>+</button><strong>{items[p.id]*price(p)} ₽</strong></div>)}{!chosen.length&&<p>Корзина пуста. <a href="catalog.html">Выбрать открытки</a></p>}
 <details><summary>Мои наборы</summary>{!!chosen.length&&<form onSubmit={e=>{e.preventDefault();if(!name.trim())return;s.setSets([...s.sets,{id:crypto.randomUUID(),name:name.trim(),items:{...items}}]);N('');M('Набор сохранён.')}}><label>Название набора<input required maxLength={60} value={name} onChange={e=>N(e.target.value)}/></label><button>Сохранить состав корзины</button></form>}
 {s.sets.length===0&&<p>Здесь появятся ваши сохранённые наборы.</p>}{s.sets.map(set=><article key={set.id}><h3>{set.name}</h3><p>{details(set.items)}</p><button onClick={()=>repeat(set.items)}>Добавить набор в корзину</button> <button onClick={()=>s.setSets(s.sets.filter(v=>v.id!==set.id))}>Удалить</button></article>)}</details></section>}
 {(!cartMode||chosen.length>0)&&<form onSubmit={submit}>{!cartMode&&<><label>Открытка<select value={item.id} onChange={e=>edit('item',e.target.value)}>{available.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>Количество<input required type="number" min="1" max="99" value={draft.qty??1} onChange={e=>edit('qty',e.target.value)}/></label></>}
 <strong>Итого: {total(items)} ₽</strong>{Object.entries(labels).map(([k,v])=><label key={k}>{v}{k==='comment'?<textarea value={draft[k]||''} onChange={e=>edit(k,e.target.value)}/>:<input required={['name','email','phone'].includes(k)} type={{email:'email',phone:'tel',date:'date'}[k]||'text'} minLength={k==='name'?2:undefined} pattern={k==='phone'?'[+0-9 ()\\-]{10,20}':undefined} value={draft[k]||''} onChange={e=>edit(k,e.target.value)}/>}</label>)}
 <details><summary>Подписать открытку</summary><p>Выберите готовый текст и при желании измените его.</p><div className="note-templates">{noteTemplates.map(([title,text])=><button type="button" key={title} onClick={()=>G(text)}>{title}</button>)}</div><label>Текст на обороте<textarea maxLength={220} value={gift} onChange={e=>G(e.target.value)}/></label><small>{gift.length} / 220</small><div className="postcard"><span>Обратная сторона</span><p>{gift||'Здесь появится ваша подпись'}</p></div></details><label className="agree"><input required type="checkbox"/>Согласен на обработку данных заявки</label><button className="btn">Подготовить письмо</button></form>}
 <p role="status">{message}</p><details><summary>История подготовленных заявок</summary>{s.history.length===0?<p>Подготовленные заявки появятся здесь.</p>:s.history.map(h=><article key={h.id}><strong>{new Date(h.date).toLocaleString('ru-RU')} · {h.sum} ₽</strong><p>{details(h.items)}</p><button onClick={()=>repeat(h.items)}>Повторить в корзине</button></article>)}</details></main>
}

