// /ui/html-inserter/html-inserter.js
(function(){
  'use strict';

  // Генерация уникального ID для изоляции CSS
  function uid() {
    return 'hi_' + Math.random().toString(36).slice(2, 9);
  }

  // Открытие модалки
  function openInsertModal(editor, onInsert) {
    // Проверяем, нет ли уже открытой модалки
    if (document.querySelector('.hi-backdrop')) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'hi-backdrop';

    const modal = document.createElement('div');
    modal.className = 'hi-modal';

    modal.innerHTML = `
      <div class="hi-header">
        <div class="hi-title">🔧 Вставить HTML + CSS</div>
        <button type="button" class="hi-close">×</button>
      </div>
      
      <div class="hi-body">
        <div class="hi-section">
          <label class="hi-label">HTML-код</label>
          <textarea class="hi-textarea" id="hiHtmlInput" placeholder="<div>Ваш HTML...</div>"></textarea>
          <div class="hi-note">💡 Вставьте любой HTML: таблицы, формы, блоки и т.д.</div>
        </div>

        <div class="hi-section">
          <label class="hi-label">CSS-стили (опционально)</label>
          <textarea class="hi-textarea" id="hiCssInput" style="min-height:100px" placeholder=".my-class { color: red; }"></textarea>
          <div class="hi-note">💡 Стили будут обернуты в &lt;style&gt; тег</div>
        </div>

        <div class="hi-checkbox-row">
          <input type="checkbox" id="hiIsolate" class="hi-checkbox" checked>
          <label for="hiIsolate" class="hi-checkbox-label">
            🔒 Изолировать стили (рекомендуется)
          </label>
        </div>
        <div class="hi-note" style="margin-top:-10px;padding-left:26px">
          Обернет блок в контейнер с уникальным классом, чтобы стили не влияли на редактор
        </div>
      </div>

      <div class="hi-footer">
        <button type="button" class="hi-btn" id="hiCancel">Отмена</button>
        <button type="button" class="hi-btn primary" id="hiInsert">✅ Вставить</button>
      </div>
    `;

    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);

    // Обработчики
    const closeBtn = modal.querySelector('.hi-close');
    const cancelBtn = modal.querySelector('#hiCancel');
    const insertBtn = modal.querySelector('#hiInsert');
    const htmlInput = modal.querySelector('#hiHtmlInput');
    const cssInput = modal.querySelector('#hiCssInput');
    const isolateCheck = modal.querySelector('#hiIsolate');

    function close() {
      if (backdrop.parentNode) {
        document.body.removeChild(backdrop);
      }
    }

    closeBtn.addEventListener('click', close);
    cancelBtn.addEventListener('click', close);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });

    insertBtn.addEventListener('click', () => {
      const html = htmlInput.value.trim();
      const css = cssInput.value.trim();
      const isolate = isolateCheck.checked;

      if (!html) {
        alert('Введите HTML-код');
        return;
      }

      // Формируем финальный HTML
      let finalHtml = html;

      if (css) {
        if (isolate) {
          // Изоляция: оборачиваем в div с уникальным классом
          const wrapClass = uid();
          const scopedCss = css.replace(/([^\r\n,{}]+)(,(?=[^}]*{)|\s*{)/g, '.' + wrapClass + ' $1$2');
          finalHtml = `<style>${scopedCss}</style><div class="${wrapClass}">${html}</div>`;
        } else {
          // Без изоляции: просто вставляем <style> + HTML
          finalHtml = `<style>${css}</style>${html}`;
        }
      }

      // Вставляем в редактор
      onInsert(finalHtml);
      close();
    });

    // Фокус на первое поле
    setTimeout(() => htmlInput.focus(), 100);
  }

  // Вставка HTML в contenteditable
  function insertHtmlIntoEditor(editor, html) {
    editor.focus();

    // Метод 1: execCommand (работает в большинстве браузеров)
    try {
      if (document.execCommand('insertHTML', false, html)) {
        return;
      }
    } catch(e) {}

    // Метод 2: Selection API (fallback)
    try {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        range.deleteContents();
        
        const temp = document.createElement('div');
        temp.innerHTML = html;
        
        const frag = document.createDocumentFragment();
        let node;
        while ((node = temp.firstChild)) {
          frag.appendChild(node);
        }
        
        range.insertNode(frag);
        
        // Перемещаем курсор в конец вставленного
        range.collapse(false);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    } catch(e) {
      console.error('Не удалось вставить HTML:', e);
    }
  }

  // Экспортируем API
  window.HtmlInserter = {
    open: openInsertModal,
    insert: insertHtmlIntoEditor
  };
})();