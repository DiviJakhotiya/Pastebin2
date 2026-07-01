const API_BASE = 'http://localhost:8000';

const editorView    = document.getElementById('editor-view');
const pasteView     = document.getElementById('paste-view');
const editor        = document.getElementById('editor');
const lineNumbers   = document.getElementById('line-numbers');
const charCount     = document.getElementById('char-count');
const btnShare      = document.getElementById('btn-share');
const btnNew        = document.getElementById('btn-new');
const btnCopyLink   = document.getElementById('btn-copy-link');
const btnRaw        = document.getElementById('btn-raw');
const pasteContent  = document.getElementById('paste-content');
const pasteLineNums = document.getElementById('paste-line-numbers');
const pasteIdLabel  = document.getElementById('paste-id-label');

let currentHash = null;

function init() {
    const hash = window.location.hash.slice(1);
    hash ? loadPaste(hash) : showEditor();
    window.addEventListener('hashchange', () => {
        const h = window.location.hash.slice(1);
        h ? loadPaste(h) : showEditor();
    });
}

editor.addEventListener('input', () => {
    updateLineNumbers();
    updateCharCount();
});

editor.addEventListener('scroll', () => {
    lineNumbers.scrollTop = editor.scrollTop;
});

editor.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
        e.preventDefault();
        const s = editor.selectionStart;
        editor.value = editor.value.substring(0, s) + '    ' + editor.value.substring(editor.selectionEnd);
        editor.selectionStart = editor.selectionEnd = s + 4;
        updateLineNumbers();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handlePublish();
    }
});

function updateLineNumbers() {
    const count = editor.value.split('\n').length;
    lineNumbers.innerHTML = Array.from({ length: count }, (_, i) => `<span>${i + 1}</span>`).join('');
}

function updateCharCount() {
    const chars = editor.value.length;
    const lines = editor.value.split('\n').length;
    charCount.textContent = `${chars.toLocaleString()} char${chars !== 1 ? 's' : ''} · ${lines} line${lines !== 1 ? 's' : ''}`;
}

async function handlePublish() {
    const text = editor.value.trim();
    if (!text) { alert("Can't publish an empty paste!"); return; }

    btnShare.textContent = 'Publishing...';
    btnShare.disabled = true;

    try {
        const res = await fetch(`${API_BASE}/data`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text })
        });
        if (!res.ok) throw new Error('Failed');
        const data = await res.json();
        const hash = data.url.split('/').pop();
        window.location.hash = hash;
    } catch (err) {
        alert('Something went wrong. Is the backend running?');
        console.error(err);
    } finally {
        btnShare.textContent = 'Publish';
        btnShare.disabled = false;
    }
}

btnShare.addEventListener('click', handlePublish);

async function loadPaste(hash) {
    showPasteView();
    currentHash = hash;
    pasteIdLabel.textContent = hash;
    pasteContent.textContent = 'Loading...';
    pasteLineNums.innerHTML = '<span>·</span>';

    try {
        const res = await fetch(`${API_BASE}/${hash}`);
        if (res.status === 404) {
            pasteContent.textContent = 'Paste not found.';
            pasteLineNums.innerHTML = '<span>1</span>';
            return;
        }
        if (!res.ok) throw new Error('Failed');
        const data = await res.json();
        pasteContent.textContent = data.text;
        updatePasteLineNumbers(data.text);
    } catch (err) {
        pasteContent.textContent = 'Error loading paste.';
        console.error(err);
    }
}

function updatePasteLineNumbers(text) {
    const count = text.split('\n').length;
    pasteLineNums.innerHTML = Array.from({ length: count }, (_, i) => `<span>${i + 1}</span>`).join('');
}

btnNew.addEventListener('click', () => { window.location.hash = ''; });

btnCopyLink.addEventListener('click', () => {
    const url = `${location.origin}${location.pathname}#${currentHash}`;
    navigator.clipboard.writeText(url).then(() => {
        const orig = btnCopyLink.textContent;
        btnCopyLink.textContent = 'Copied!';
        setTimeout(() => { btnCopyLink.textContent = orig; }, 1500);
    });
});

btnRaw.addEventListener('click', () => {
    if (currentHash) window.open(`${API_BASE}/${currentHash}`, '_blank');
});

function showEditor() {
    editorView.style.display = 'flex';
    pasteView.style.display = 'none';
    editor.value = '';
    updateLineNumbers();
    updateCharCount();
    editor.focus();
}

function showPasteView() {
    editorView.style.display = 'none';
    pasteView.style.display = 'flex';
}

document.addEventListener('DOMContentLoaded', init);
