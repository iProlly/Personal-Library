
// NOTES PANEL
const notesDiv = document.createElement('div');
notesDiv.id = 'book-note-section';
notesDiv.style.marginLeft = '1em';
notesDiv.style.flex = '1';
notesDiv.style.display = 'none';
notesDiv.style.flexDirection = 'column';
notesDiv.style.alignItems = 'center';
notesDiv.style.justifyContent = 'center';
notesDiv.style.textAlign = 'center';
notesDiv.innerHTML = '<p style="color:#777;">📖 Select a book to view notes</p>';

function showBookNote(book) {
  const key = `note-${book.title}-${book.author}`;
  const existing = localStorage.getItem(key) || '';
  notesDiv.style.display = 'block';
  notesDiv.style.alignItems = 'stretch';
  notesDiv.style.justifyContent = 'flex-start';
  notesDiv.innerHTML = `
    <h4>โน๊ตสำหรับ "${book.title}"</h4>
    <textarea id="note-textarea" rows="6" style="width:100%;">${existing}</textarea>
    <br/><button id="save-note-btn">บันทึก</button>
  `;
  const textarea = notesDiv.querySelector('#note-textarea');

  function autoResize() {
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  }

  autoResize();
  textarea.addEventListener('input', autoResize);

  document.getElementById('save-note-btn').onclick = () => {
    localStorage.setItem(key, document.getElementById('note-textarea').value);
    alert('Note saved.');
  };
}

document.addEventListener('DOMContentLoaded', () => {
  const physicalBooks = JSON.parse(localStorage.getItem('physicalBooks') || '{}');
  const electronicBooks = JSON.parse(localStorage.getItem('electronicBooks') || '{}');
  const futureBooks = JSON.parse(localStorage.getItem('futureBooks') || '{}');
  initLibrary('physical', physicalBooks, 'physicalBooks');
  initLibrary('electronic', electronicBooks, 'electronicBooks');
  initLibrary('future', futureBooks, 'futureBooks');
});

function initLibrary(prefix, booksObj, storageKey) {
  const section = document.getElementById(prefix + '-library');
  if (!section) return;
  section.innerHTML = '';
  const wrapper = document.createElement('div');
  wrapper.className = 'library-container';

  const sidebar = document.createElement('nav');
  sidebar.id = prefix + '-sidebar';

  const contentWrapper = document.createElement('div');
  contentWrapper.style.display = 'flex';
  contentWrapper.style.flex = '1';
  contentWrapper.style.gap = '1rem';
  contentWrapper.style.alignItems = 'flex-start';

  const content = document.createElement('section');
  content.id = prefix + '-content';
  content.style.flex = '1';

  contentWrapper.appendChild(content);

  if (prefix === "physical") {
    contentWrapper.appendChild(notesDiv);
  }

  wrapper.appendChild(sidebar);
  wrapper.appendChild(contentWrapper);
  section.appendChild(wrapper);

  const addForm = document.createElement('div');
  addForm.className = 'add-category-form';
  addForm.innerHTML = `
    <input id="${prefix}-new-category-name" placeholder="หมวดหมู่หนังสือใหม่" />
    <button id="${prefix}-add-category-btn">เพิ่มหมวดหมู่</button>
  `;
  const localInput = addForm.querySelector(`#${prefix}-new-category-name`);
  const localBtn   = addForm.querySelector(`#${prefix}-add-category-btn`);
  localBtn.onclick = () => {
    const name = localInput.value.trim();
    if (!name) return alert('โปรดใส่ชื่อหมวดหมู่');
    if (!booksObj[name]) {
      booksObj[name] = [];
      localStorage.setItem(storageKey, JSON.stringify(booksObj));
      renderCategories();
      selectCategory(name);
      localInput.value = '';
    } else {
      alert('หมวดหมู่นี้มีอยู่แล้ว');
    }
  };

  function renderCategories() {
    sidebar.innerHTML = '';
    Object.keys(booksObj).forEach((cat, idx) => {
      const item = document.createElement('div');
      item.className = 'category-item';
      const catDel = document.createElement('span');
      catDel.className = 'delete-marker-cat';
      catDel.textContent = '❌';
      catDel.onclick = e => {
        e.stopPropagation();
        if (confirm(`ลบหมวดหมู่ "${cat}" ใช่ไหม? หนังสือจะหายไปหมดเลย`)) {
          delete booksObj[cat];
          localStorage.setItem(storageKey, JSON.stringify(booksObj));
          renderCategories();
          const rem = Object.keys(booksObj);
          if (rem.length) selectCategory(rem[0]);
          else document.getElementById(prefix + '-content').innerHTML = '<p style="font-style:italic">ยังไม่มีหมวดหมู่</p>';
        }
      };
      item.appendChild(catDel);
      const label = document.createElement('span');
      label.textContent = cat;
      item.appendChild(label);
      item.onclick = () => selectCategory(cat);
      sidebar.appendChild(item);
      if (idx === 0) item.classList.add('active');
    });
  }

  function selectCategory(cat) {
    sidebar.querySelectorAll('.category-item').forEach(el => {
      el.classList.toggle('active', el.textContent === cat);
    });
    renderBooks(cat);
  }

  function renderBooks(cat) {
    notesDiv.style.display = 'none';
    content.querySelectorAll('ul, .add-book-form, .toggle-delete-btn, p').forEach(n => n.remove());
    const list = booksObj[cat] || [];
    const ul = document.createElement('ul');
    if (list.length === 0) {
      const p = document.createElement('p');
      p.textContent = 'ยังไม่มีหนังสือในหมวดหมู่นี้';
      p.style.fontStyle = 'italic';
      content.appendChild(p);
    } else {
      list.forEach((book, i) => {
        const li = document.createElement('li');
        const del = document.createElement('span');
        del.className = 'delete-marker';
        del.textContent = '❌';
        del.onclick = e => {
          if (!content.classList.contains('delete-mode')) return;
          e.stopPropagation();
          if (confirm(`Delete "${book.title}"?`)) {
            booksObj[cat].splice(i, 1);
            localStorage.setItem(storageKey, JSON.stringify(booksObj));
            renderBooks(cat);
          }
        };
        li.appendChild(del);
        const info = document.createElement('span');
        info.innerHTML = `<strong>${i+1}. ${book.title}</strong> by ${book.author}`;
        info.style.cursor = 'pointer';
        info.onclick = () => showBookNote(book);
        li.appendChild(info);
        const pctSpan = document.createElement('span');
        pctSpan.className = 'progress-text';
        pctSpan.textContent = book.progress + '%';
        li.appendChild(pctSpan);
        const progressContainer = document.createElement('div');
        progressContainer.className = 'progress-container';
        const fill = document.createElement('div');
        fill.className = 'progress-fill';
        fill.style.width = book.progress + '%';
        const handle = document.createElement('div');
        handle.className = 'progress-handle';
        handle.style.left = book.progress + '%';
        progressContainer.append(fill, handle);
        li.appendChild(progressContainer);
        ul.appendChild(li);
        handle.addEventListener('mousedown', e => {
          e.stopPropagation();
          const onMove = ev => {
            const rect = progressContainer.getBoundingClientRect();
            let x = ev.clientX - rect.left;
            let pct = Math.min(100, Math.max(0, x / rect.width * 100));
            fill.style.width = pct + '%';
            handle.style.left = pct + '%';
            pctSpan.textContent = Math.round(pct) + '%';
          };
          const onUp = ev => {
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
            book.progress = parseInt(pctSpan.textContent);
            localStorage.setItem(storageKey, JSON.stringify(booksObj));
          };
          document.addEventListener('mousemove', onMove);
          document.addEventListener('mouseup', onUp);
        });
      });
      content.appendChild(ul);
    }

    const form = document.createElement('div');
    form.className = 'add-book-form';
    form.innerHTML = `
      <h4>เพิ่มหนังสือไปยัง "${cat}"</h4>
      <input id="title-input" placeholder="ชื่อหนังสือ" />
      <input id="author-input" placeholder="ผู้แต่ง" />
      <button id="add-book-btn">เพิ่มหนังสือ</button>
    `;
    content.appendChild(form);
    form.querySelector('#add-book-btn').onclick = () => {
      const title = form.querySelector('#title-input').value.trim();
      const author = form.querySelector('#author-input').value.trim();
      if (!title || !author) return alert('โปรดใส่ชื่อหนังสือและผู้แต่ง');
      booksObj[cat].push({ title, author, progress: 0 });
      localStorage.setItem(storageKey, JSON.stringify(booksObj));
      renderBooks(cat);
    };

    // Persistent delete mode
    if (typeof window.deleteModeState === "undefined") window.deleteModeState = false;
    const btn = document.createElement('button');
    btn.className = 'toggle-delete-btn';
    btn.textContent = window.deleteModeState ? 'ออกจากโหมดลบ' : 'ลบหนังสือ';
    content.appendChild(btn);
    if (window.deleteModeState) content.classList.add('delete-mode');
    btn.onclick = () => {
      window.deleteModeState = !window.deleteModeState;
      btn.textContent = window.deleteModeState ? 'ออกจากโหมดลบ' : 'ลบหนังสือ';
      content.classList.toggle('delete-mode', window.deleteModeState);
    };
  }

  const delCatBtn = document.createElement('button');
  delCatBtn.textContent = 'ลบหมวดหมู่';
  delCatBtn.id = prefix + '-delete-cat-btn';
  delCatBtn.onclick = () => {
    deleteCatMode = !deleteCatMode;
    delCatBtn.textContent = deleteCatMode ? 'ออกจากโหมดลบ' : 'ลบหมวดหมู่';
    sidebar.classList.toggle('delete-cat-mode', deleteCatMode);
  };
  content.insertBefore(addForm, content.firstChild);
  content.appendChild(delCatBtn);
  renderCategories();

  if (Object.keys(booksObj).length) {
    selectCategory(Object.keys(booksObj)[0]);
  } else {
    content.innerHTML = '<p style="font-style:italic">ยังไม่มีหมวดหมู่</p>';
    content.appendChild(addForm);
    content.appendChild(delCatBtn);
  }

  let deleteCatMode = false;
}


// ——— Theme toggle ———
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('theme-toggle');
  const root = document.documentElement;
  // 1) Initialize theme from localStorage (default to light)
  const saved = localStorage.getItem('theme') || 'light';
  root.dataset.theme = saved;
  toggle.textContent = saved === 'light' ? '🌙' : '☀️';

  // 2) On click, switch and save
  toggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    localStorage.setItem('theme', next);
    toggle.textContent = next === 'light' ? '🌙' : '☀️';
  });
});
