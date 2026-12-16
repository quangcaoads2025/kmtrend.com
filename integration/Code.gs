function doPost(e) {
  const json = value => ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
  const lock = LockService.getScriptLock();
  try {
    const props = PropertiesService.getScriptProperties();
    const secret = props.getProperty('SHEETS_SECRET');
    const d = JSON.parse(e.postData.contents);
    if (!secret || secret.length < 32 || d.secret !== secret || !/^0[35789]\d{8}$/.test(d.phone)) return json({ok:false});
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
    sheet.getRange(last+1,3).setNumberFormat('@');
    sheet.getRange(last+1,1,1,6).setValues([[now,literal(d.name),d.phone,literal(d.service),literal(d.message),'']]);
    SpreadsheetApp.flush();
    return json({ok:true});
  } catch (_) {return json({ok:false})}
  finally { if(lock.hasLock()) lock.releaseLock(); }
}
