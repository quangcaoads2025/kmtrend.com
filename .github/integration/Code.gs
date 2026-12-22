// Chạy một lần từ Tiện ích > Apps Script của bảng nhận khách.
function lienKetBang() {
  const file = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = file.getSheetByName('KMTrend.com');
  if (!sheet || sheet.getSheetId() !== 1574263821) throw Error('Sai trang tính');
  PropertiesService.getScriptProperties().setProperty('SHEET_ID', file.getId());
  console.log(file.getName(), sheet.getName(), sheet.getSheetId());
}

function doPost(e) {
  const json = value => ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
  const lock = LockService.getScriptLock();
  try {
    const props = PropertiesService.getScriptProperties();
    if (!e.postData || e.postData.contents.length > 10000) return json({ok:false});
    const d = JSON.parse(e.postData.contents);
    const contact = d.source === '/lien-he/';
    const services = contact
      ? ['Quảng cáo đa nền tảng','Website & Landing Page','Nội dung & Mạng xã hội','AI & Automation','Đo lường & Dữ liệu','Khác']
      : ['Facebook Ads','Google Ads','TikTok Ads','Zalo Ads','Sàn TMĐT','Website & phần mềm','Dịch vụ mạng xã hội'];
    if (d.website || !services.includes(d.service) || d.consent !== 'yes' ||
        !['/','/mang-xa-hoi/','/quy-trinh/','/lien-he/'].includes(d.source) ||
        typeof d.phone !== 'string' || !/^0[35789]\d{8}$/.test(d.phone) ||
        typeof d.name !== 'string' || !/^[\p{L}\p{M} .'’\-]{2,80}$/u.test(d.name.trim()) ||
        !/\p{L}.*\p{L}/u.test(d.name) || typeof d.message !== 'string' || d.message.length > 1500)
      return json({ok:false,invalid:true});
    d.name = d.name.trim();
    d.message = d.message.trim();
    // Append only a bounded KM label after checking the user text limit.
    // Older callers already include the label in message.
    if (d.attribution !== undefined) {
      if (typeof d.attribution !== 'string' ||
          !/^\[KM\|[a-z0-9]{1,24}\|(google_ads|facebook_ads|zalo_ads|tiktok_ads|google|facebook|zalo|tiktok|other|direct)\|\/[a-z0-9/-]{0,200}\]$/.test(d.attribution))
        return json({ok:false,invalid:true});
      d.message += '\n' + d.attribution;
    }
    lock.waitLock(6000);
    const sheet = SpreadsheetApp.openById(props.getProperty('SHEET_ID')).getSheetByName('KMTrend.com');
    if (!sheet || sheet.getLastRow()<1) return json({ok:false});
    const last = sheet.getLastRow();
    const headers = sheet.getRange(1,1,1,6).getDisplayValues()[0].map(x=>x.trim().toLowerCase());
    if (headers.join('|')!=='dấu thời gian|họ tên khách|số điện thoại|dịch vụ quan tâm|nội dung|ghi chú') return json({ok:false});
    const now = new Date();
    if (last>1) {
      const rows = sheet.getRange(Math.max(2,last-199),1,Math.min(200,last-1),3).getValues();
      if (rows.some(r=>r[0] instanceof Date && now-r[0]<300000 && String(r[2])===d.phone))
        return json({ok:false,duplicate:true});
    }
    const literal = value => /^[=+@\-]/.test(value.trim()) ? "'"+value : value;
    if (last === sheet.getMaxRows()) sheet.insertRowAfter(last);
    const source = 'https://kmtrend.com' + d.source;
    const values = [d.name,d.phone,d.service,d.message,source];
    sheet.getRange(last+1,2,1,5).setNumberFormat('@');
    sheet.getRange(last+1,1,1,6).setValues([[now,...values.map(literal)]]);
    SpreadsheetApp.flush();
    const range = sheet.getRange(last+1,1,1,6);
    const row = range.getValues()[0];
    const verified = row[0] instanceof Date && Math.abs(row[0]-now)<2000 &&
      !range.getFormulas()[0].some(Boolean) &&
      values.every((v,i)=>row[i+1]===v);
    return json({ok:verified,verified});
  } catch (_) {return json({ok:false})}
  finally { if(lock.hasLock()) lock.releaseLock(); }
}
