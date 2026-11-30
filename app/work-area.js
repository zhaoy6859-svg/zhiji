'use strict';
(() => {
  const names = { library: '资料库', wiki: '知识库', workspace: '工作区', connections: '连接' };
  let pageId = '';
  let libraryRequest = 0;
  const drafts = new Map();
  const status = text => { $('work-status').textContent = text; };
  function button(label, action) {
    const item = el('button', 'work-line', label);
    item.type = 'button';
    item.addEventListener('click', () => Promise.resolve(action()).catch(error => status(errorText(error))));
    return item;
  }
  function navigate(key) {
    $('work-area').hidden = !key;
    $('shell').classList.toggle('work-open', Boolean(key));
    for (const id of ['chats', ...Object.keys(names)]) {
      const nav = $('rail-' + id);
      const current = id === (key || 'chats');
      nav.classList.toggle('is-current', current);
      if (current) nav.setAttribute('aria-current', 'page');
      else nav.removeAttribute('aria-current');
      if (names[id]) $('work-' + id).hidden = key !== id;
    }
    if (key) $('work-title').textContent = names[key];
    status('');
  }
  async function library() {
    const request = ++libraryRequest;
    const results = await window.zhiji.searchLibrary($('library-search').value.trim());
    if (request !== libraryRequest || docView !== 'search' || $('work-library').hidden) return;
    const host = $('library-results');
    host.replaceChildren();
    for (const row of results) {
      const item = button(row.excerpt, async () => {
        if (state.busy) return status('当前回复结束后可定位原消息。');
        await selectConversation(row.conversationId);
        navigate('');
        const target = document.querySelector('[data-message-id="' + CSS.escape(row.id) + '"]');
        target?.scrollIntoView({ block: 'center' });
        target?.animate([{backgroundColor:'#e7efe8'}, {backgroundColor:'transparent'}], 1000);
      });
      item.prepend(el('small', '', row.title + ' · ' + formatWhen(row.stamp)));
      host.append(item);
    }
    if (!results.length) status('没有匹配的消息。');
    else status('');
  }
  function edit(page) {
    pageId = page.id;
    const draft = drafts.get(pageId) || page;
    $('wiki-title').value = draft.title;
    $('wiki-body').value = draft.body;
    $('wiki-category').value = draft.category || '主题';
    status('');
  }
  let wikiTab = 'profile';
  $('wiki-tabs').onclick = event => {
    if (!event.target.dataset.tab) return;
    wikiTab = event.target.dataset.tab;
    wiki().catch(error => status(errorText(error)));
  };
  async function wiki() {
    const overview = $('wiki-overview');
    overview.replaceChildren();
    for (const tab of $('wiki-tabs').children) tab.setAttribute('aria-pressed', tab.dataset.tab === wikiTab);
    $('wiki-index').hidden = $('wiki-form').hidden = wikiTab !== 'pages';
    overview.hidden = wikiTab === 'pages';
    if (wikiTab === 'profile') {
      overview.append(avatarNode(userSpec(state.identity)),el('h2','',state.identity.nickname),button('编辑昵称与头像',openSettings),el('h2','','资料来源'));
      for (const profile of state.profiles) overview.append(el('p','',profile.name + ' · 命主档案'));
      overview.append(button('查看命主档案',()=> $('rail-profiles').click()));
      return;
    }
    if (wikiTab === 'daily') {
      const latest = await window.zhiji.searchLibrary('');
      if (wikiTab !== 'daily') return;
      overview.append(el('p','sheet-note','按本地日期整理最近 100 条消息，点击可回到原文。'));
      let previous;
      for (const row of latest) {
        const date = new Date(row.stamp).toLocaleDateString('zh-CN');
        if (date !== previous) overview.append(el('h2','',date));
        previous = date;
        overview.append(button(row.title + ' · ' + row.excerpt,async () => {
          if (state.busy) return status('请在回复结束后打开。');
          await selectConversation(row.conversationId);
          navigate('');
          document.querySelector('[data-message-id="'+CSS.escape(row.id)+'"]')?.scrollIntoView({block:'center'});
        }));
      }
      if (!latest.length) overview.append(el('p','','还没有会话记录。'));
      return;
    }
    const pages = await window.zhiji.wikiPages();
    $('wiki-list').replaceChildren();
    for (const category of ['主题','项目','人物','机构']) {
      const group = pages.filter(page => page.category === category);
      if (group.length) $('wiki-list').append(el('h2','',category),...group.map(page => button(page.title, () => edit(page))));
    }
  }
  async function workspacePage() {
    const conversation = active();
    const id = conversation && conversation.workspaceId;
    const workspace = state.workspaces.find((item) => item.id === id);
    $('workspace-status').textContent = workspace
      ? workspace.name + ' · ' + workspace.path
      : '还没有选择工作区。选一个文件夹后，会绑定到当前会话。';
    const host = $('workspace-files');
    host.replaceChildren();
    if (!workspace) {
      $('workspace-bind').hidden = true;
      return;
    }
    $('workspace-bind').hidden = false;
    const result = await window.zhiji.workspaceFiles(workspace.id);
    if (!result.files.length) {
      host.append(el('p', 'sheet-note', '这个文件夹里没有可读文本。'));
      return;
    }
    for (const file of result.files) {
      const row = button(file.name + ' · ' + Math.ceil(file.size / 1024) + 'KB', async () => {
        if (state.busy) return status('这一轮回复结束后再引用文件。');
        const read = await window.zhiji.readWorkspaceFileIn(workspace.id, file.name);
        state.attachments.push({ name: read.name, text: read.text.slice(0, 2400) });
        paintAttachments();
        navigate('');
        status('已引用 ' + read.name + '，发消息时会带给知几。');
      });
      row.append(el('small', '', '引用'));
      host.append(row);
    }
  }
  $('workspace-pick').onclick = async () => {
    try {
      const saved = await window.zhiji.chooseWorkspace();
      if (!saved) return;
      state.workspaces = saved.workspaces || state.workspaces;
      const conversation = active();
      if (conversation) {
        const linked = await window.zhiji.setConversationWorkspace(conversation.id, saved.workspace.id);
        state.conversations = linked.conversations || state.conversations;
        const found = state.conversations.find((item) => item.id === conversation.id);
        if (found) replaceConversation(found);
      }
      await workspacePage();
      if (typeof paintWorkspaces === 'function') paintWorkspaces();
      if (typeof paintList === 'function') paintList();
      status('已绑定 ' + saved.workspace.name);
    } catch (error) { status(errorText(error)); }
  };
  $('workspace-bind').onclick = async () => {
    const conversation = active();
    if (!conversation) return status('先选一席会话。');
    const workspace = state.workspaces.find((item) => item.id === conversation.workspaceId);
    if (!workspace) return status('先选择一个文件夹。');
    const linked = await window.zhiji.setConversationWorkspace(conversation.id, workspace.id);
    state.conversations = linked.conversations;
    replaceConversation(linked.conversation);
    if (typeof paintWorkspaces === 'function') paintWorkspaces();
    if (typeof paintList === 'function') paintList();
    status('这席会话已绑定 ' + workspace.name);
  };
  async function connections() {
    const host = $('connection-models');
    host.textContent = '正在读取 LM Studio…';
    const { models, message } = await window.zhiji.listLocalModels();
    state.localModels = models || [];
    host.replaceChildren(...state.localModels.map(model => button(model.name + ' · ' + (model.loaded ? '已加载' : '本机已下载'), async () => {
      status('正在切换到 ' + model.name);
      await chooseLocal(model.id);
      await connections();
      const result = await window.zhiji.modelStatus();
      status(result.ready ? '当前使用 ' + model.name : $('trial-line').textContent || '载入未完成');
    })));
    if (!state.localModels.length) host.textContent = message || '尚未发现本机模型。';
  }
  for (const [key, render] of Object.entries({ library: async () => { await refreshDocs(); }, wiki, workspace: workspacePage, connections })) {
    $('rail-' + key).onclick = () => { navigate(key); render().catch(error => status(errorText(error))); };
  }
  $('rail-chats').onclick = $('work-back').onclick = () => navigate('');
  $('rail-reminders').onclick = () => $('open-reminders').click();
  $('library-search').oninput = () => library().catch(error => status(errorText(error)));
  $('wiki-new').onclick = () => { edit({id:'', title:'', body:''}); $('wiki-title').focus(); };
  $('wiki-form').oninput = () => drafts.set(pageId,{title:$('wiki-title').value,category:$('wiki-category').value,body:$('wiki-body').value});
  $('wiki-form').onsubmit = async event => {
    event.preventDefault();
    try {
      const old = pageId;
      pageId = await window.zhiji.saveWiki({id:pageId,title:$('wiki-title').value,category:$('wiki-category').value,body:$('wiki-body').value});
      drafts.delete(old);
      await wiki();
      status('已保存到本机。');
    } catch (error) { status(errorText(error)); }
  };
  $('connection-api').onclick = () => openApi().catch(error => status(errorText(error)));
  $('connection-hf').onclick = () => $('open-hf').click();
})();
