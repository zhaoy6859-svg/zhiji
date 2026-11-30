'use strict';

let docView = 'mine', docParent = null, editingDoc, afterSave;
function docButton(title, click) {
  const item = el('button','work-line',title);
  item.type = 'button';
  item.onclick = () => Promise.resolve(click()).catch(e => { $('work-status').textContent = errorText(e); });
  return item;
}
async function editDoc(meta, refresh) {
  editingDoc = meta.id ? await window.zhiji.document(meta.id) : meta;
  afterSave = refresh;
  $('doc-heading').textContent = {file:'文档',meeting:'会议记录',folder:'文件夹'}[editingDoc.kind];
  $('doc-name').value = editingDoc.title || '';
  $('doc-text').value = editingDoc.body || '';
  $('doc-text-label').hidden = editingDoc.kind === 'folder';
  $('doc-status').textContent = '';
  $('doc-dialog').showModal();
  $('doc-name').focus();
}
async function refreshDocs() {
  const mine = docView === 'mine', searching = docView === 'search';
  $('msg-search-section').hidden = !searching;
  $('doc-browser').hidden = searching;
  $('doc-folder').hidden = !mine;
  $('doc-import').hidden = $('folder-import').hidden = !mine;
  $('doc-new').hidden = docView === 'shared';
  $('doc-up').hidden = !docParent;
  for (const button of $('doc-tabs').children) button.setAttribute('aria-pressed', button.dataset.docs === docView);
  $('work-status').textContent = '';
  if (searching) { $('library-search').dispatchEvent(new Event('input')); return; }
  const docs = await window.zhiji.documents();
  const host = $('doc-list');
  host.replaceChildren();
  const draw = doc => {
    const item = docButton(doc.title, async () => {
      if (doc.kind === 'folder') {docParent = doc.id; await refreshDocs();}
      else await editDoc(doc,refreshDocs);
    });
    const room = state.conversations.find(c => c.id === doc.room);
    item.append(el('small','', [room?.title, doc.kind === 'folder' ? '文件夹' : '文档', formatWhen(doc.updated)].filter(Boolean).join(' · ')));
    host.append(item);
  };
  if (mine && !docParent) {
    const recent = docs.filter(doc=>!doc.room && doc.kind === 'file').slice(0,3);
    if (recent.length) {host.append(el('h2','','最近修改'));recent.forEach(draw);}
  }
  const entries = docs.filter(doc => mine ? !doc.room && doc.kind !== 'meeting' && doc.parent === docParent : docView === 'shared' ? Boolean(doc.room) : doc.kind === 'meeting');
  host.append(el('h2','',docParent ? docs.find(d=>d.id===docParent)?.title : $('doc-tabs').querySelector('[aria-pressed=true]').textContent));
  if ($('doc-sort').value === 'name') entries.sort((a,b)=>a.title.localeCompare(b.title,'zh-CN'));
  const filtered = entries.filter(doc => !$('doc-type').value || doc.kind === $('doc-type').value);
  filtered.forEach(draw);
  if (!filtered.length) host.append(el('p','sheet-note',docView === 'shared' ? '从会话详情中新建的文档会出现在这里。' : '这里还没有文档。'));
}
async function renderRoomDocs(drawer,room) {
  const content = el('section','room-docs');
  drawer.append(content);
  const refresh = async () => {
    const docs = (await window.zhiji.documents()).filter(doc => doc.room === room);
    content.replaceChildren(docButton('＋ 新建会话文档',()=>editDoc({kind:'file',room},refresh)));
    for (const doc of docs) content.append(docButton(doc.title,()=>editDoc(doc,refresh)));
  };
  await refresh();
}
$('doc-tabs').onclick = event => {
  if (!event.target.dataset.docs) return;
  docView = event.target.dataset.docs;
  docParent = null;
  $('doc-type').value = '';
  refreshDocs();
};
$('doc-type').onchange = refreshDocs;
$('doc-sort').onchange = refreshDocs;
$('doc-up').onclick = async () => {docParent = (await window.zhiji.document(docParent))?.parent || null; await refreshDocs();};
$('doc-new').onclick = () => editDoc({kind: docView === 'meeting' ? 'meeting' : 'file',parent:docParent},refreshDocs);
$('doc-folder').onclick = () => editDoc({kind:'folder',parent:docParent},refreshDocs);
$('doc-close').onclick = () => $('doc-dialog').close();
$('doc-form').onsubmit = async event => {
  event.preventDefault();
  try {
    await window.zhiji.saveDocument({...editingDoc,title:$('doc-name').value,body:$('doc-text').value});
    $('doc-dialog').close(); await afterSave();
  } catch(e) { $('doc-status').textContent = errorText(e); }
};
$('doc-import').onclick = () => $('doc-file').click();
$('folder-import').onclick = () => $('doc-tree').click();
async function importTexts(event) {
  const picker = event.target;
  const parent = docParent;
  try {
    const selected = Array.from(picker.files);
    const files = selected.filter(file => /\.(txt|csv|md)$/i.test(file.name));
    if (!files.length) throw Error('请选择包含 TXT、Markdown 或 CSV 文件的目录或文件。');
    const entries = [];
    for (const file of files) {
      if (file.size > 2*1024*1024) throw Error(file.name + ' 超过 2 MB。');
      entries.push({path:file.webkitRelativePath || file.name,body:await file.text()});
    }
    await window.zhiji.importDocuments({parent,entries});
    await refreshDocs();
    $('work-status').textContent = '已导入 ' + entries.length + ' 份文本。';
  } catch(error) { $('work-status').textContent = errorText(error); }
  finally { picker.value = ''; }
}
$('doc-file').onchange = $('doc-tree').onchange = importTexts;

const grip = $('drawer-grip');
function resizeDetail(width) {
  const card = grip.parentElement;
  card.style.setProperty('--detail-width', Math.max(230,Math.min(width,card.clientWidth * 0.65)) + 'px');
}
grip.onpointerdown = event => grip.setPointerCapture(event.pointerId);
grip.onpointermove = event => {
  if (grip.hasPointerCapture(event.pointerId)) resizeDetail(grip.parentElement.getBoundingClientRect().right - event.clientX);
};
grip.onkeydown = event => {
  if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  resizeDetail($('drawer').offsetWidth + (event.key === 'ArrowLeft' ? 20 : -20));
};
