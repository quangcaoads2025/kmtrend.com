// Whole Vietnamese đồng only. Percentages and counts keep native number inputs.
const kmVnd = (() => {
  const formatter = new Intl.NumberFormat('vi-VN', {maximumFractionDigits:0});
  const grouped = /^\d{1,3}([., \u00a0\u202f])\d{3}(?:\1\d{3})*$/;
  function number(field) {
    if (!field.hasAttribute('data-vnd')) return field.valueAsNumber;
    if (!/^\d{1,3}(?:\.\d{3})*$/.test(field.value)) return NaN;
    return Number(field.value.replaceAll('.', ''));
  }
  function normalize(field, editing=false) {
    const text=field.value, pos=field.selectionStart ?? text.length;
    const raw=text.trim().replace(/\s*(?:đ|₫|vnd)$/i,'');
    const allowed=/^\d+$/.test(raw) || grouped.test(raw) || (editing && /^[\d.]+$/.test(raw) && /\d/.test(raw));
    const value=allowed ? Number(raw.replace(/\D/g,'')) : NaN;
    const valid=Number.isSafeInteger(value) && value>=Number(field.dataset.min) && value<=Number(field.dataset.max);
    field.setCustomValidity(valid ? '' : 'Nhập số tiền hợp lệ theo đồng.');
    if (!Number.isSafeInteger(value)) return;
    const tail=text.slice(pos).replace(/\D/g,'').length;
    const formatted=formatter.format(value);
    if (formatted===text) return;
    field.value=formatted;
    let cursor=formatted.length;
    for(let n=tail; n && cursor>0;) if(formatted[--cursor]!=='.') n--;
    field.setSelectionRange(cursor,cursor);
  }
  for (const field of document.querySelectorAll('input[data-vnd]')) {
    normalize(field);
    field.addEventListener('beforeinput',e=>{
      const i=field.selectionStart;
      if (i!==field.selectionEnd) return;
      // Skip a grouping dot when deleting the adjacent digit.
      if(e.inputType==='deleteContentBackward' && field.value[i-1]==='.')field.setSelectionRange(Math.max(0,i-2),i);
      if(e.inputType==='deleteContentForward' && field.value[i]==='.')field.setSelectionRange(i,i+2);
    });
    field.addEventListener('input',e=>{
      if(!e.isComposing)normalize(field, /^(insertText|delete.*|history.*)$/.test(e.inputType) && !e.data?.includes('.'));
    });
    field.addEventListener('compositionend',()=>field.dispatchEvent(new Event('input',{bubbles:true})));
  }
  function reset(fields) {
    for(const f of fields){
      f.value=f.defaultValue;
      if(f.hasAttribute('data-vnd'))normalize(f);
    }
  }
  return {number,reset};
})();
