/* מחולל Excel קטן, בלי ספריות חיצוניות. עובד בדפדפן וב-Node. */
(function(root){
var enc=new TextEncoder();
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
var CT=(function(){var t=[];for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc(b){var c=0xFFFFFFFF;for(var i=0;i<b.length;i++)c=CT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function zip(files){
  var parts=[],cen=[],off=0;
  files.forEach(function(f){
    var nm=enc.encode(f.name),d=f.data,c=crc(d);
    var h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,0,true);h.setUint16(12,0x21,true);
    h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nm.length,true);h.setUint16(28,0,true);
    parts.push(new Uint8Array(h.buffer),nm,d);
    var e=new DataView(new ArrayBuffer(46));
    e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x0800,true);e.setUint16(10,0,true);e.setUint16(12,0,true);e.setUint16(14,0x21,true);
    e.setUint32(16,c,true);e.setUint32(20,d.length,true);e.setUint32(24,d.length,true);e.setUint16(28,nm.length,true);e.setUint32(42,off,true);
    cen.push(new Uint8Array(e.buffer),nm);
    off+=30+nm.length+d.length;
  });
  var cl=0;cen.forEach(function(x){cl+=x.length});
  var end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,cl,true);end.setUint32(16,off,true);
  var all=parts.concat(cen,[new Uint8Array(end.buffer)]),n=0;all.forEach(function(x){n+=x.length});
  var out=new Uint8Array(n),p=0;all.forEach(function(x){out.set(x,p);p+=x.length});return out;
}
var HEAD=["ענף","קורס","בקשה לשריון אולם (נגב/ שילה)","תאריך","שעת כניסה לאולם","שעת יציאה מהאולם","מהות/מטרת האירוע",null,"כמויות אנשים"];
function colL(i){return"ABCDEFGHI"[i]}
function build(rows,logo){
  var ss=[],idx={};
  function S(t){if(!(t in idx)){idx[t]=ss.length;ss.push(t)}return idx[t]}
  function sc(r,c,t,s){return'<c r="'+colL(c)+r+'" s="'+s+'" t="s"><v>'+S(t)+'</v></c>'}
  function blank(r,c,s){return'<c r="'+colL(c)+r+'" s="'+s+'"/>'}
  var R=[];
  function row(n,cells,ht){R.push('<row r="'+n+'"'+(ht?' ht="'+ht+'" customHeight="1"':'')+'>'+cells+'</row>')}
  row(1,sc(1,0,"- שמור -",3),16);
  row(2,sc(2,0,"עמוד 1 מתוך 1 עמודים",3),14);
  row(3,"",18);row(4,"",30);
  row(5,sc(5,0,"פורמט בקשה לשריון אולם",2),30);
  row(6,"",16);
  row(7,sc(7,0,"שילה/ נגב",2),30);
  row(8,"",18);row(9,"",18);
  var h="";
  for(var c=0;c<9;c++){h+=c===7?'<c r="H10" s="1" t="s"><v>'+S("\u0001contact")+'</v></c>':sc(10,c,HEAD[c],1)}
  row(10,h,80);
  rows.forEach(function(q,i){
    var n=11+i,v=[q.branch,q.course,q.hall,q.date,q.entry,q.exit,q.purpose,q.contact,q.people],x="";
    for(var c=0;c<9;c++)x+=sc(n,c,v[c]||"",4);
    row(n,x,Math.max(70,22*(String(q.contact||"").split("\n").length+1)));
  });
  var last=10+rows.length;
  var sheet='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:I'+last+'"/><sheetViews><sheetView rightToLeft="1" workbookViewId="0" showGridLines="0" tabSelected="1"/></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols>'
   +[9,9,14,13,11,11,24,24,10].map(function(w,i){return'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>'}).join("")
   +'</cols><sheetData>'+R.join("")+'</sheetData><mergeCells count="4"><mergeCell ref="A1:I1"/><mergeCell ref="A2:I2"/><mergeCell ref="A5:I5"/><mergeCell ref="A7:I7"/></mergeCells><pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>'+(logo?'<drawing r:id="rId1"/>':'')+'</worksheet>';
  var sst='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="'+ss.length+'" uniqueCount="'+ss.length+'">'+ss.map(function(t){
    if(t==="\u0001contact")return'<si><r><rPr><b/><sz val="12"/><rFont val="Arial"/></rPr><t>איש קשר ומס\' טלפון -</t></r><r><rPr><sz val="12"/><rFont val="Arial"/></rPr><t xml:space="preserve">\nמוביל האירוע והחתום על האולם</t></r></si>';
    return'<si><t xml:space="preserve">'+esc(t)+'</t></si>'}).join("")+'</sst>';
  var styles='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="5"><font><sz val="12"/><name val="Arial"/></font><font><b/><sz val="12"/><name val="Arial"/></font><font><b/><u/><sz val="20"/><name val="Arial"/></font><font><sz val="9"/><color rgb="FF595959"/><name val="Arial"/></font><font><b/><sz val="13"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FF000000"/></left><right style="thin"><color rgb="FF000000"/></right><top style="thin"><color rgb="FF000000"/></top><bottom style="thin"><color rgb="FF000000"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="49" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1" readingOrder="2"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" readingOrder="2"/></xf><xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" readingOrder="2"/></xf><xf numFmtId="49" fontId="4" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1" readingOrder="2"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  var files=[
   {name:"[Content_Types].xml",data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>'+(logo?'<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>':'')+'</Types>')},
   {name:"_rels/.rels",data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')},
   {name:"xl/workbook.xml",data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView rtl="1"/></bookViews><sheets><sheet name="בקשה לשריון אולם" sheetId="1" r:id="rId1"/></sheets></workbook>')},
   {name:"xl/_rels/workbook.xml.rels",data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/></Relationships>')},
   {name:"xl/worksheets/sheet1.xml",data:enc.encode(sheet)},
   {name:"xl/styles.xml",data:enc.encode(styles)},
   {name:"xl/sharedStrings.xml",data:enc.encode(sst)}
  ];
  if(logo){
   files.push({name:"xl/worksheets/_rels/sheet1.xml.rels",data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/></Relationships>')});
   files.push({name:"xl/drawings/drawing1.xml",data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><xdr:oneCellAnchor><xdr:from><xdr:col>8</xdr:col><xdr:colOff>180000</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>30000</xdr:rowOff></xdr:from><xdr:ext cx="700000" cy="700000"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="2" name="סמל"/><xdr:cNvPicPr/></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="700000" cy="700000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>')});
   files.push({name:"xl/drawings/_rels/drawing1.xml.rels",data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image1.png"/></Relationships>')});
   files.push({name:"xl/media/image1.png",data:logo});
  }
  return zip(files);
}
root.buildXlsx=build;
})(typeof window!=="undefined"?window:globalThis);
