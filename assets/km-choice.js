(() => {
  const root=document.querySelector('#social.social-solutions');
  if(!root)return;
  const form=document.getElementById('leadForm');
  const service=form?.elements.namedItem('service'), note=form?.elements.namedItem('message');
  let preset='',kind='';
  service?.addEventListener('change',()=>{
    if(service.value!==kind && preset && note.value.startsWith(preset)){
      note.value=note.value.slice(preset.length);
      preset='';
    }
  });
  root.addEventListener('click',e=>{
    const tab=e.target.closest('.social-tab');
    if(tab) root.querySelectorAll('details[open]').forEach(el=>el.open=false);
    const pick=e.target.closest('.km-pick');
    if(!pick||!service||!note||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    const typed=preset && note.value.startsWith(preset)?note.value.slice(preset.length):note.value;
    const next='Tôi cần tư vấn về '+pick.dataset.topic+'. ';
    if(note.maxLength>0 && (next+typed).length>note.maxLength)return;
    kind=pick.dataset.kind;
    preset=next;
    service.value=kind;
    note.value=next+typed;
    form.tabIndex=-1;
    form.focus({preventScroll:true});
    form.scrollIntoView({block:'start',behavior:'instant'});
  });
  root.querySelectorAll('.km-group').forEach(group=>group.addEventListener('toggle',()=>{
    if(!group.open)return;
    root.querySelectorAll('.km-group[open]').forEach(other=>{if(other!==group)other.open=false});
    const rect=group.getBoundingClientRect();
    if(rect.top<85||rect.top>innerHeight-140)group.scrollIntoView({block:'start',behavior:'instant'});
  }));
  const query=new URLSearchParams(location.search);
  if(query.has('kenh'))window.addEventListener('DOMContentLoaded',()=>{
    const tab=Array.from(root.querySelectorAll('.social-tab')).find(x=>x.dataset.panel===query.get('kenh')+'-panel');
    if(!tab)return;
    tab.click();
    const group=Array.from(root.querySelectorAll('.social-panel.active details')).find(x=>x.dataset.need===query.get('nhom'));
    if(group)group.open=true;
  });
})();
