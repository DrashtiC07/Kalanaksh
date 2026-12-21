import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

type Choice = { id: string; name: string; sample: ReactNode };
type Props = {
  label: string;
  value: string;
  choices: Choice[];
  onChange: (id: string) => void;
  preview?: ReactNode;
};

export function LetterPicker({label,value,choices,onChange,preview}:Props) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const search = useRef({term:'',time:0});
  const selected = Math.max(0,choices.findIndex(item=>item.id===value));
  const [active,setActive] = useState(-1);
  const open = active >= 0;

  useLayoutEffect(()=>{
    if (!open) return;
    const trigger = button.current!;
    const list = menu.current!;
    const dialog = trigger.closest('dialog')!;
    function position() {
      const box = trigger.getBoundingClientRect();
      const bounds = dialog.getBoundingClientRect();
      const below = bounds.bottom - box.bottom - 14;
      const above = box.top - bounds.top - 68;
      const up = below < list.scrollHeight && above > below;
      const width = Math.min(bounds.width - 24, Math.max(248,box.width));
      list.style.width = width+'px';
      list.style.left = Math.min(box.left,bounds.right-width-12)+'px';
      // Keep the last visible swatch whole, including the menu padding and border.
      const space = up ? above : below;
      const rows = Math.min(6, Math.floor((space-12)/44));
      list.style.maxHeight = Math.max(56,rows*44+12)+'px';
      list.style.top = (up ? box.top - list.offsetHeight - 6 : box.bottom + 6)+'px';
    }
    function outside(event:PointerEvent) {
      if (!trigger.parentElement?.contains(event.target as Node)) setActive(-1);
    }
    const dismiss = () => setActive(-1);
    position();
    document.addEventListener('pointerdown',outside,true);
    dialog.addEventListener('scroll',dismiss);
    window.addEventListener('resize',dismiss);
    return ()=>{
      document.removeEventListener('pointerdown',outside,true);
      dialog.removeEventListener('scroll',dismiss);
      window.removeEventListener('resize',dismiss);
    };
  },[open,choices.length]);

  useLayoutEffect(()=>{
    const list = menu.current;
    const row = list?.children[active] as HTMLElement | undefined;
    if (!list || !row) return;
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
    else if (row.offsetTop+row.offsetHeight > list.scrollTop+list.clientHeight)
      list.scrollTop = row.offsetTop+row.offsetHeight-list.clientHeight;
  },[active]);

  function commit(index:number) {
    if (choices[index]) onChange(choices[index].id);
    setActive(-1);
    button.current?.focus({preventScroll:true});
  }
  function keyDown(e:KeyboardEvent<HTMLButtonElement>) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    switch(e.key) {
      case 'Escape':
        if (!open) return;
        e.stopPropagation();
        setActive(-1);
        break;
      case 'Home': setActive(0); break;
      case 'End': setActive(choices.length-1); break;
      case 'ArrowDown': setActive(open ? Math.min(active+1,choices.length-1) : selected); break;
      case 'ArrowUp': setActive(open ? Math.max(0,active-1) : selected); break;
      case 'Enter': case ' ':
        if (open) commit(active);
        else setActive(selected);
        break;
      default: {
        if (e.key.length!==1) return;
        const now=Date.now();
        const term=(now-search.current.time<650 ? search.current.term : '')+e.key.toLowerCase();
        search.current={term,time:now};
        const match=choices.findIndex(c=>c.name.toLowerCase().startsWith(term));
        if (match>=0) setActive(match);
      }
    }
    e.preventDefault();
  }
  return <div className="letter-picker">
    <label id={id} htmlFor={id+'-trigger'}>{label}</label>
    <button id={id+'-trigger'} ref={button} type="button" role="combobox" aria-expanded={open}
      aria-controls={open ? id+'-list' : undefined} aria-activedescendant={open ? id+'-'+active : undefined}
      disabled={!choices.length} onBlur={()=>setActive(-1)} onKeyDown={keyDown}
      onClick={event=>{event.currentTarget.focus({preventScroll:true}); setActive(open ? -1 : selected);}}>
      {preview ?? choices[selected]?.sample}
      <span>{choices[selected]?.name ?? '…'}</span>
      <svg aria-hidden="true" viewBox="0 0 16 16"><path d="m4 6 4 4 4-4"/></svg>
    </button>
    {open && <div className="letter-menu" ref={menu} id={id+'-list'} role="listbox" aria-labelledby={id}
      onMouseDown={e=>e.preventDefault()}>
      {choices.map((item,i)=><div key={item.id} id={id+'-'+i} role="option" aria-selected={i===selected}
        data-active={active===i} onClick={()=>commit(i)}>
        {item.sample}<span>{item.name}</span>
        {i===selected && <svg aria-hidden="true" viewBox="0 0 16 16"><path d="m2 8 4 4 8-8"/></svg>}
      </div>)}
    </div>}
  </div>;
}
