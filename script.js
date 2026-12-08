// Smooth scroll, reveal, menu, back-to-top & page effects
function bindBasePageControls() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        if (anchor.dataset.navBound) return;
        anchor.dataset.navBound = '1';
        anchor.addEventListener('click', function (e) {
            if (document.body.classList.contains('dev-mode-active')) return;
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);

            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 70,
                    behavior: 'smooth'
                });
            }
        });
    });

    const hamburger = document.getElementById('hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger && navLinks && !hamburger.dataset.bound) {
        hamburger.dataset.bound = '1';
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });
    }

    const backToTop = document.getElementById('backToTop');

    if (backToTop && !backToTop.dataset.bound) {
        backToTop.dataset.bound = '1';
        if (!window.__backToTopScrollBound) {
            window.__backToTopScrollBound = true;
            window.addEventListener('scroll', () => {
                const btn = document.getElementById('backToTop');
                if (!btn) return;
                if (window.scrollY > 400) {
                    btn.classList.add('visible');
                } else {
                    btn.classList.remove('visible');
                }
            });
        }

        backToTop.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    const hero = document.querySelector('.theme-pollo .case-study-hero');
    const glitchTitle = document.querySelector('.theme-pollo .case-study-hero .glitch');

    if (hero && glitchTitle && !glitchTitle.dataset.polloBound) {
        glitchTitle.dataset.polloBound = '1';
        let motionTimeout;
        const MOTION_DELAY = 150;

        const turnOnBlackout = () => {
            if (!hero.classList.contains('blackout')) {
                hero.classList.add('blackout');
            }
        };

        const turnOffBlackout = () => {
            if (hero.classList.contains('blackout')) {
                hero.classList.remove('blackout');
            }
        };

        const handleMouseMove = () => {
            turnOnBlackout();
            clearTimeout(motionTimeout);
            motionTimeout = setTimeout(turnOffBlackout, MOTION_DELAY);
        };

        const handleMouseLeave = () => {
            clearTimeout(motionTimeout);
            turnOffBlackout();
        };

        glitchTitle.addEventListener('mousemove', handleMouseMove);
        glitchTitle.addEventListener('mouseleave', handleMouseLeave);
    }
}

bindBasePageControls();

// Simple reveal animation on scroll
const observeElements = document.querySelectorAll('.skill-card, .project-card, .achievement-card, .section-title');

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = 1;
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, { threshold: 0.1 });

observeElements.forEach(el => {
    el.style.opacity = 0;
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'all 0.6s ease-out';
    observer.observe(el);
});

// =========================================
// Random 3D Art Showcase
// =========================================
const ArtShowcase = (() => {
    let currentIndex = -1;

    function getItems() {
        return Array.from(document.querySelectorAll('#artPool .art-item'));
    }

    function showIndex(idx) {
        const items = getItems();
        const img = document.getElementById('artDisplayImg');
        const title = document.getElementById('artDisplayTitle');
        const caption = document.getElementById('artDisplayCaption');
        if (!img || !title || !caption || items.length === 0) return;

        const safeIdx = ((idx % items.length) + items.length) % items.length;
        currentIndex = safeIdx;
        const item = items[safeIdx];
        const src = item.getAttribute('data-src') || '';
        const itemTitle = item.getAttribute('data-title') || '3D Artwork';
        const itemCaption = item.getAttribute('data-caption') || '';

        img.src = src;
        img.alt = itemTitle;
        title.textContent = itemTitle;
        caption.textContent = itemCaption;
        if (item.hasAttribute('data-dev-upload-file')) {
            img.setAttribute('data-dev-upload-file', item.getAttribute('data-dev-upload-file'));
        } else {
            img.removeAttribute('data-dev-upload-file');
        }
    }

    function pickRandom() {
        const items = getItems();
        if (items.length === 0) return;
        let next = Math.floor(Math.random() * items.length);
        if (items.length > 1 && next === currentIndex) {
            next = (next + 1 + Math.floor(Math.random() * (items.length - 1))) % items.length;
        }
        showIndex(next);
    }

    function init() {
        const btn = document.getElementById('shuffleArtBtn');
        if (btn && !btn.dataset.bound) {
            btn.dataset.bound = '1';
            btn.addEventListener('click', pickRandom);
        }
        if (getItems().length > 0) {
            pickRandom();
        }
    }

    return { init, pickRandom, showIndex, getItems };
})();

document.addEventListener('DOMContentLoaded', () => {
    ArtShowcase.init();
});

// =========================================
// Secret 7-Click Developer Mode + GitHub Publisher
// =========================================
(() => {
    // SHA-256 of the Developer Mode password ("brownie-dev")
    const DEV_PASSWORD_HASH = 'b7bf49dedb946039db784d258d31aac0bbd6433f0ade48394e9780734e26a9c5';
    const DEFAULT_OWNER = 'minion12345q';
    const DEFAULT_REPO = 'minion12345q.github.io';
    const DEFAULT_BRANCH = 'main';

    let devModeActive = false;
    let pendingUploads = {}; // filename -> base64 string (without data: prefix)

    function getRepoFilePath() {
        let p = window.location.pathname || '/';
        if (p.endsWith('/')) return 'index.html';
        const parts = p.split('/').filter(Boolean);
        const last = parts[parts.length - 1] || 'index.html';
        return last.includes('.') ? last : 'index.html';
    }

    function getDraftKey() {
        return 'devDraft:' + getRepoFilePath();
    }

    // Pure JS SHA-256 fallback so password verification works on file:// as well as https://
    function sha256Fallback(ascii) {
        function rightRotate(value, amount) {
            return (value >>> amount) | (value << (32 - amount));
        }
        const mathPow = Math.pow;
        const maxWord = mathPow(2, 32);
        let result = '';
        const words = [];
        const asciiBitLength = ascii.length * 8;
        const hash = [];
        const k = [];
        let primeCounter = 0;
        const isComposite = {};
        for (let candidate = 2; primeCounter < 64; candidate++) {
            if (!isComposite[candidate]) {
                for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
                hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
                k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
            }
        }
        ascii += '\x80';
        while (ascii.length % 64 - 56) ascii += '\x00';
        for (let i = 0; i < ascii.length; i++) {
            const j = ascii.charCodeAt(i);
            words[i >> 2] |= j << ((3 - i) % 4) * 8;
        }
        words[words.length] = (asciiBitLength / maxWord) | 0;
        words[words.length] = asciiBitLength;
        for (let j = 0; j < words.length;) {
            const w = words.slice(j, j += 16);
            const oldHash = hash.slice(0);
            for (let i = 0; i < 64; i++) {
                const w15 = w[i - 15], w2 = w[i - 2];
                const a = hash[0], e = hash[4];
                const temp1 = hash[7]
                    + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
                    + ((e & hash[5]) ^ ((~e) & hash[6]))
                    + k[i]
                    + (w[i] = (i < 16) ? w[i] : (
                        w[i - 16]
                        + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
                        + w[i - 7]
                        + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
                    ) | 0);
                const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
                    + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
                hash.unshift((temp1 + temp2) | 0);
                hash[4] = (hash[4] + temp1) | 0;
                hash.length = 8;
            }
            for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
        }
        for (let i = 0; i < 8; i++) {
            for (let j = 3; j + 1; j--) {
                const b = (hash[i] >> (j * 8)) & 255;
                result += ((b < 16) ? '0' : '') + b.toString(16);
            }
        }
        return result;
    }

    async function sha256Hex(str) {
        if (window.crypto && window.crypto.subtle) {
            const buf = new TextEncoder().encode(str);
            const digest = await window.crypto.subtle.digest('SHA-256', buf);
            return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
        }
        const utf8 = unescape(encodeURIComponent(str));
        return sha256Fallback(utf8);
    }

    function showToast(html, duration = 4000) {
        document.querySelectorAll('.dev-toast').forEach(t => t.remove());
        const toast = document.createElement('div');
        toast.className = 'dev-toast';
        toast.setAttribute('data-dev-ui', 'true');
        toast.innerHTML = html;
        document.body.appendChild(toast);
        if (duration > 0) {
            setTimeout(() => toast.remove(), duration);
        }
    }

    function sanitizeFilename(name) {
        const clean = (name || 'image.png').toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
        return `upload-${Date.now()}-${clean || 'image.png'}`;
    }

    function readFileAsUpload(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                const dataUrl = String(reader.result || '');
                const base64 = dataUrl.split(',')[1] || '';
                const filename = sanitizeFilename(file.name);
                pendingUploads[filename] = base64;
                resolve({ filename, dataUrl, base64 });
            };
            reader.onerror = () => reject(new Error('Failed to read image file.'));
            reader.readAsDataURL(file);
        });
    }

    function closeModals() {
        document.querySelectorAll('[data-dev-modal="true"]').forEach(el => el.remove());
    }

    function createModal(title, hint, bodyHtml, actionsHtml) {
        closeModals();
        const backdrop = document.createElement('div');
        backdrop.className = 'dev-modal-backdrop';
        backdrop.setAttribute('data-dev-ui', 'true');
        backdrop.setAttribute('data-dev-modal', 'true');
        backdrop.innerHTML = `
            <div class="dev-modal" role="dialog" aria-modal="true">
                <h3>${title}</h3>
                ${hint ? `<p class="dev-modal-hint">${hint}</p>` : ''}
                <div class="dev-modal-body">${bodyHtml}</div>
                <div class="dev-modal-actions">${actionsHtml}</div>
            </div>
        `;
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) closeModals();
        });
        document.body.appendChild(backdrop);
        return backdrop;
    }

    // Secret corner trigger button (plus Alt+Shift+D shortcut)
    function ensureSecretTriggerButton() {
        if (document.getElementById('devSecretBtn')) return;
        const btn = document.createElement('button');
        btn.id = 'devSecretBtn';
        btn.type = 'button';
        btn.className = 'dev-secret-btn';
        btn.setAttribute('data-dev-ui', 'true');
        btn.setAttribute('aria-label', 'Developer Access');
        btn.textContent = '</>';
        btn.addEventListener('click', () => {
            if (!devModeActive && !document.querySelector('[data-dev-modal="true"]')) {
                openPasswordModal();
            }
        });
        document.body.appendChild(btn);
    }

    document.addEventListener('DOMContentLoaded', ensureSecretTriggerButton);
    if (document.readyState !== 'loading') {
        ensureSecretTriggerButton();
    }

    document.addEventListener('keydown', (e) => {
        if (e.altKey && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
            if (!devModeActive && !document.querySelector('[data-dev-modal="true"]')) {
                e.preventDefault();
                openPasswordModal();
            }
        }
    });

    function openPasswordModal() {
        const modal = createModal(
            'Developer Mode',
            'Enter the developer password to edit this page, upload images, and publish changes.',
            `<div class="dev-field">
                <label for="devPasswordInput">Password</label>
                <input id="devPasswordInput" type="password" autocomplete="current-password" placeholder="Enter password">
                <div class="dev-error" id="devPasswordError"></div>
            </div>`,
            `<button type="button" class="dev-btn" id="devPwCancel">Cancel</button>
             <button type="button" class="dev-btn dev-btn-primary" id="devPwUnlock">Unlock</button>`
        );

        const input = modal.querySelector('#devPasswordInput');
        const err = modal.querySelector('#devPasswordError');
        const unlock = async () => {
            const val = input.value;
            const hash = await sha256Hex(val);
            if (hash === DEV_PASSWORD_HASH) {
                sessionStorage.setItem('devModeUnlocked', '1');
                closeModals();
                enterDevMode();
            } else {
                err.textContent = 'Incorrect password.';
                input.select();
            }
        };

        modal.querySelector('#devPwCancel').addEventListener('click', closeModals);
        modal.querySelector('#devPwUnlock').addEventListener('click', unlock);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') unlock();
            if (e.key === 'Escape') closeModals();
        });
        setTimeout(() => input.focus(), 20);
    }

    // Serialize clean HTML for draft or GitHub commit
    function buildCleanPageHtml({ forPublish }) {
        const clone = document.documentElement.cloneNode(true);

        // Remove all Dev UI overlays, modals, toasts, toolbars
        clone.querySelectorAll('[data-dev-ui="true"]').forEach(el => el.remove());

        // Remove dev-mode-active class on body
        const cloneBody = clone.querySelector('body');
        if (cloneBody) {
            cloneBody.classList.remove('dev-mode-active');
            cloneBody.removeAttribute('style');
        }

        // Restore stashed onclicks and clean dev attributes
        clone.querySelectorAll('[data-dev-stashed-onclick]').forEach(el => {
            el.setAttribute('onclick', el.getAttribute('data-dev-stashed-onclick'));
            el.removeAttribute('data-dev-stashed-onclick');
        });

        clone.querySelectorAll('[contenteditable]').forEach(el => el.removeAttribute('contenteditable'));
        clone.querySelectorAll('[data-dev-replaceable]').forEach(el => {
            el.removeAttribute('data-dev-replaceable');
            if (el.getAttribute('title') === 'Click in Developer Mode to upload & replace image') {
                el.removeAttribute('title');
            }
        });
        clone.querySelectorAll('[data-dev-bound], [data-dev-img-bound], [data-nav-bound], [data-bound], [data-pollo-bound]').forEach(el => {
            el.removeAttribute('data-dev-bound');
            el.removeAttribute('data-dev-img-bound');
            el.removeAttribute('data-nav-bound');
            el.removeAttribute('data-bound');
            el.removeAttribute('data-pollo-bound');
        });
        clone.querySelectorAll('.dev-removable').forEach(el => el.classList.remove('dev-removable'));

        // Clean IntersectionObserver inline animation styles so page loads properly for visitors
        clone.querySelectorAll('.skill-card, .project-card, .achievement-card, .section-title').forEach(el => {
            el.style.removeProperty('opacity');
            el.style.removeProperty('transform');
            el.style.removeProperty('transition');
            if (!el.getAttribute('style')) el.removeAttribute('style');
        });

        // If publishing to GitHub, rewrite uploaded Data URLs to clean repo filenames
        if (forPublish) {
            clone.querySelectorAll('[data-dev-upload-file]').forEach(el => {
                const fname = el.getAttribute('data-dev-upload-file');
                if (el.tagName === 'IMG') {
                    el.setAttribute('src', fname);
                } else if (el.classList.contains('art-item')) {
                    el.setAttribute('data-src', fname);
                } else if (el.classList.contains('project-image-cover') || el.classList.contains('video-link-card')) {
                    if (el.classList.contains('video-link-card')) {
                        el.style.backgroundImage = `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url('${fname}')`;
                    } else {
                        el.style.backgroundImage = `url('${fname}')`;
                    }
                }
                el.removeAttribute('data-dev-upload-file');
            });

            // Ensure Random 3D Art stage src is clean (not a data: URL)
            const poolFirst = clone.querySelector('#artPool .art-item');
            const stageImg = clone.querySelector('#artDisplayImg');
            const stageTitle = clone.querySelector('#artDisplayTitle');
            const stageCaption = clone.querySelector('#artDisplayCaption');
            if (poolFirst && stageImg) {
                stageImg.setAttribute('src', poolFirst.getAttribute('data-src') || '');
                if (stageTitle) stageTitle.textContent = poolFirst.getAttribute('data-title') || '';
                if (stageCaption) stageCaption.textContent = poolFirst.getAttribute('data-caption') || '';
            }
        }

        return '<!DOCTYPE html>\n' + clone.outerHTML;
    }

    let draftSaveTimer = null;
    function saveDraft() {
        if (!devModeActive) return;
        clearTimeout(draftSaveTimer);
        draftSaveTimer = setTimeout(() => {
            try {
                const bodyClone = document.body.cloneNode(true);
                bodyClone.querySelectorAll('[data-dev-ui="true"]').forEach(el => el.remove());
                bodyClone.querySelectorAll('[contenteditable]').forEach(el => el.removeAttribute('contenteditable'));
                bodyClone.querySelectorAll('[data-dev-replaceable]').forEach(el => el.removeAttribute('data-dev-replaceable'));
                bodyClone.querySelectorAll('.dev-removable').forEach(el => el.classList.remove('dev-removable'));
                bodyClone.querySelectorAll('[data-dev-stashed-onclick]').forEach(el => {
                    el.setAttribute('onclick', el.getAttribute('data-dev-stashed-onclick'));
                    el.removeAttribute('data-dev-stashed-onclick');
                });
                const payload = {
                    bodyHtml: bodyClone.innerHTML,
                    pendingUploads
                };
                localStorage.setItem(getDraftKey(), JSON.stringify(payload));
            } catch (err) {
                showToast('Draft exceeds browser storage limit — click <b>Publish</b> to save directly to GitHub.', 5000);
            }
        }, 250);
    }

    function restoreDraftIfAny() {
        const raw = localStorage.getItem(getDraftKey());
        if (!raw) return false;
        try {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed.bodyHtml === 'string') {
                document.body.innerHTML = parsed.bodyHtml;
                pendingUploads = parsed.pendingUploads || {};
                bindBasePageControls();
                ArtShowcase.init();
                return true;
            }
        } catch (e) {
            localStorage.removeItem(getDraftKey());
        }
        return false;
    }

    function refreshEditableSurface() {
        if (!devModeActive) return;

        // Stash inline onclick on project cards so clicking to edit doesn't navigate
        document.querySelectorAll('.project-card[onclick]').forEach(card => {
            card.setAttribute('data-dev-stashed-onclick', card.getAttribute('onclick'));
            card.removeAttribute('onclick');
        });

        // Make text elements directly editable
        const textSelectors = [
            'header h1', 'header h2', 'header p',
            'main h2', 'main h3', 'main h4', 'main p', 'main li',
            'section h2', 'section h3', 'section h4', 'section p', 'section li',
            '.meta-label', '.meta-value', '.role', '.asset-label', '.footer h2', '.footer p'
        ];
        document.querySelectorAll(textSelectors.join(',')).forEach(el => {
            if (el.closest('[data-dev-ui="true"]') || el.closest('.navbar') || el.closest('#artPool')) return;
            if (el.id === 'artDisplayTitle' || el.id === 'artDisplayCaption') return;
            el.setAttribute('contenteditable', 'true');
            if (!el.dataset.devBound) {
                el.dataset.devBound = '1';
                el.addEventListener('input', () => {
                    if (el.classList.contains('glitch')) {
                        el.setAttribute('data-text', el.textContent.trim());
                    }
                    saveDraft();
                });
            }
        });

        // Mark images and cover divs as click-to-replace
        document.querySelectorAll('img, .project-image-cover').forEach(el => {
            if (el.closest('[data-dev-ui="true"]') || el.closest('#artPool')) return;
            if (el.id === 'artDisplayImg') return;
            el.setAttribute('data-dev-replaceable', '1');
            el.title = 'Click in Developer Mode to upload & replace image';
            if (!el.dataset.devImgBound) {
                el.dataset.devImgBound = '1';
                el.addEventListener('click', (e) => {
                    if (!devModeActive) return;
                    e.preventDefault();
                    e.stopPropagation();
                    pickAndReplaceImage(el);
                });
            }
        });

        // Add delete buttons to cards, sections, and custom blocks
        const removableSelectors = '.project-card, .skill-card, .achievement-card, .dev-added-block, section.dev-custom-section';
        document.querySelectorAll(removableSelectors).forEach(el => {
            if (el.closest('[data-dev-ui="true"]')) return;
            el.classList.add('dev-removable');
            if (!el.querySelector(':scope > .dev-delete-btn')) {
                const del = document.createElement('button');
                del.type = 'button';
                del.className = 'dev-delete-btn';
                del.setAttribute('data-dev-ui', 'true');
                del.title = 'Remove item';
                del.textContent = '×';
                del.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    el.remove();
                    saveDraft();
                });
                el.appendChild(del);
            }
        });

        renderDevArtPool();
    }

    function renderDevArtPool() {
        const pool = document.getElementById('artPool');
        if (!pool) return;
        pool.querySelectorAll('.dev-art-thumb').forEach(el => el.remove());

        const items = Array.from(pool.querySelectorAll('.art-item'));
        items.forEach((item, idx) => {
            const thumb = document.createElement('div');
            thumb.className = 'dev-art-thumb';
            thumb.setAttribute('data-dev-ui', 'true');

            const src = item.getAttribute('data-src') || '';
            const title = item.getAttribute('data-title') || 'Untitled 3D Art';
            const caption = item.getAttribute('data-caption') || '';

            thumb.innerHTML = `
                <button type="button" class="dev-delete-btn" title="Delete 3D art">×</button>
                <img src="${src}" alt="${title}">
                <div class="dev-art-thumb-title" contenteditable="true">${title}</div>
                <div class="dev-art-thumb-caption" contenteditable="true">${caption}</div>
                <div style="display:flex; gap:4px; margin-top:4px;">
                    <button type="button" class="dev-btn" style="flex:1; padding:4px 6px; font-size:0.72rem;" data-action="preview">Preview</button>
                    <button type="button" class="dev-btn" style="flex:1; padding:4px 6px; font-size:0.72rem;" data-action="replace">Image</button>
                </div>
            `;

            const titleEl = thumb.querySelector('.dev-art-thumb-title');
            const capEl = thumb.querySelector('.dev-art-thumb-caption');
            titleEl.addEventListener('input', () => {
                item.setAttribute('data-title', titleEl.textContent.trim());
                saveDraft();
            });
            capEl.addEventListener('input', () => {
                item.setAttribute('data-caption', capEl.textContent.trim());
                saveDraft();
            });

            thumb.querySelector('[data-action="preview"]').addEventListener('click', () => {
                ArtShowcase.showIndex(idx);
            });

            thumb.querySelector('[data-action="replace"]').addEventListener('click', () => {
                triggerImageUpload(async ({ filename, dataUrl }) => {
                    item.setAttribute('data-src', dataUrl);
                    item.setAttribute('data-dev-upload-file', filename);
                    ArtShowcase.showIndex(idx);
                    renderDevArtPool();
                    saveDraft();
                });
            });

            thumb.querySelector('.dev-delete-btn').addEventListener('click', () => {
                item.remove();
                renderDevArtPool();
                ArtShowcase.pickRandom();
                saveDraft();
            });

            pool.appendChild(thumb);
        });
    }

    function triggerImageUpload(onLoaded) {
        const picker = document.createElement('input');
        picker.type = 'file';
        picker.accept = 'image/*';
        picker.style.display = 'none';
        picker.setAttribute('data-dev-ui', 'true');
        picker.addEventListener('change', async () => {
            const file = picker.files && picker.files[0];
            picker.remove();
            if (!file) return;
            try {
                const uploaded = await readFileAsUpload(file);
                onLoaded(uploaded);
            } catch (err) {
                showToast('Could not read selected image.');
            }
        });
        document.body.appendChild(picker);
        picker.click();
    }

    function pickAndReplaceImage(targetEl) {
        triggerImageUpload(({ filename, dataUrl }) => {
            if (targetEl.tagName === 'IMG') {
                targetEl.src = dataUrl;
            } else {
                targetEl.style.backgroundImage = `url('${dataUrl}')`;
            }
            targetEl.setAttribute('data-dev-upload-file', filename);
            saveDraft();
            showToast(`Updated image (${filename}). Click Publish to save live.`);
        });
    }

    function ensureArtSectionExists() {
        let pool = document.getElementById('artPool');
        if (pool) return pool;

        const footer = document.querySelector('footer');
        const section = document.createElement('section');
        section.id = 'art-3d';
        section.className = 'section';
        section.innerHTML = `
            <div class="container">
                <h2 class="section-title">3D Art</h2>
                <div class="art-showcase">
                    <div class="art-stage" id="artStage">
                        <img id="artDisplayImg" src="" alt="Random 3D Art Showcase">
                        <div class="art-meta">
                            <h3 id="artDisplayTitle">3D Art</h3>
                            <p id="artDisplayCaption"></p>
                        </div>
                    </div>
                    <div class="art-controls">
                        <button type="button" class="cta-btn cta-btn-sm" id="shuffleArtBtn">Shuffle 3D Art</button>
                    </div>
                    <div class="art-pool" id="artPool" aria-label="3D Art Pool"></div>
                </div>
            </div>
        `;
        if (footer && footer.parentNode) {
            footer.parentNode.insertBefore(section, footer);
        } else {
            document.body.appendChild(section);
        }
        ArtShowcase.init();
        return document.getElementById('artPool');
    }

    function openAddModal() {
        const isCaseStudy = !!document.querySelector('main.case-study-content');
        const options = isCaseStudy
            ? `<option value="cs-section">New Section (Heading + Text + Image)</option>
               <option value="image-block">Upload Image Block</option>
               <option value="text-block">Text Paragraph</option>`
            : `<option value="art-3d">3D Art Piece (Random 3D Art Pool)</option>
               <option value="project-card">Project Card</option>
               <option value="skill-card">Skill Card</option>
               <option value="new-section">New Portfolio Section</option>
               <option value="image-block">Upload Image Block</option>`;

        const modal = createModal(
            'Add New Content',
            'Upload images or add new cards and sections directly to this page.',
            `<div class="dev-field">
                <label for="devAddType">What to add</label>
                <select id="devAddType">${options}</select>
             </div>
             <div id="devAddFields"></div>
             <div class="dev-error" id="devAddError"></div>`,
            `<button type="button" class="dev-btn" id="devAddCancel">Cancel</button>
             <button type="button" class="dev-btn dev-btn-primary" id="devAddConfirm">Add to Page</button>`
        );

        const typeSel = modal.querySelector('#devAddType');
        const fieldsBox = modal.querySelector('#devAddFields');
        const errBox = modal.querySelector('#devAddError');

        function renderFields() {
            const t = typeSel.value;
            errBox.textContent = '';
            if (t === 'art-3d') {
                fieldsBox.innerHTML = `
                    <div class="dev-field"><label>Title</label><input id="fTitle" placeholder="e.g. Custom Profile Picture 3D"></div>
                    <div class="dev-field"><label>Caption / Tools</label><input id="fCaption" placeholder="e.g. Blender / Cycles" value="Blender 3D"></div>
                    <div class="dev-field"><label>Upload Image</label><input id="fImage" type="file" accept="image/*"></div>
                `;
            } else if (t === 'project-card') {
                fieldsBox.innerHTML = `
                    <div class="dev-field"><label>Category</label>
                        <select id="fGroup"><option value="solo">Solo Projects</option><option value="team">Team Projects</option></select>
                    </div>
                    <div class="dev-field"><label>Project Title</label><input id="fTitle" placeholder="Project name"></div>
                    <div class="dev-field"><label>Role Badge</label><input id="fRole" value="Solo Developer"></div>
                    <div class="dev-field"><label>Description</label><textarea id="fDesc" rows="2" placeholder="Short description"></textarea></div>
                    <div class="dev-field"><label>Link URL (optional)</label><input id="fLink" placeholder="e.g. https://... or #"></div>
                    <div class="dev-field"><label>Cover Image</label><input id="fImage" type="file" accept="image/*"></div>
                `;
            } else if (t === 'skill-card') {
                fieldsBox.innerHTML = `
                    <div class="dev-field"><label>Skill Title</label><input id="fTitle" placeholder="e.g. Shaders / VFX"></div>
                    <div class="dev-field"><label>Details</label><textarea id="fDesc" rows="2" placeholder="Tools or topics"></textarea></div>
                `;
            } else if (t === 'image-block') {
                fieldsBox.innerHTML = `
                    <div class="dev-field"><label>Upload Image</label><input id="fImage" type="file" accept="image/*"></div>
                    <div class="dev-field"><label>Caption (optional)</label><input id="fCaption" placeholder="Image caption"></div>
                `;
            } else {
                fieldsBox.innerHTML = `
                    <div class="dev-field"><label>Section Heading</label><input id="fTitle" placeholder="Section title"></div>
                    <div class="dev-field"><label>Text Content</label><textarea id="fDesc" rows="3" placeholder="Write section text..."></textarea></div>
                    <div class="dev-field"><label>Optional Image</label><input id="fImage" type="file" accept="image/*"></div>
                `;
            }
        }

        typeSel.addEventListener('change', renderFields);
        renderFields();
        modal.querySelector('#devAddCancel').addEventListener('click', closeModals);

        modal.querySelector('#devAddConfirm').addEventListener('click', async () => {
            const t = typeSel.value;
            errBox.textContent = '';

            const fileInput = fieldsBox.querySelector('#fImage');
            const file = fileInput && fileInput.files && fileInput.files[0];
            let uploaded = null;
            if (file) {
                uploaded = await readFileAsUpload(file);
            }

            if (t === 'art-3d') {
                if (!uploaded) { errBox.textContent = 'Please select an image to upload.'; return; }
                const pool = ensureArtSectionExists();
                const title = (fieldsBox.querySelector('#fTitle').value || '3D Artwork').trim();
                const caption = (fieldsBox.querySelector('#fCaption').value || '').trim();
                const art = document.createElement('article');
                art.className = 'art-item';
                art.setAttribute('data-src', uploaded.dataUrl);
                art.setAttribute('data-title', title);
                art.setAttribute('data-caption', caption);
                art.setAttribute('data-dev-upload-file', uploaded.filename);
                pool.appendChild(art);
                ArtShowcase.showIndex(ArtShowcase.getItems().length - 1);
            } else if (t === 'project-card') {
                const grids = document.querySelectorAll('#projects .projects-grid');
                const group = fieldsBox.querySelector('#fGroup').value;
                const targetGrid = group === 'team' ? grids[0] : (grids[1] || grids[0]);
                if (!targetGrid) { errBox.textContent = 'Could not find Projects grid.'; return; }

                const title = (fieldsBox.querySelector('#fTitle').value || 'New Project').trim();
                const role = (fieldsBox.querySelector('#fRole').value || 'Developer').trim();
                const desc = (fieldsBox.querySelector('#fDesc').value || 'Project description.').trim();
                const link = (fieldsBox.querySelector('#fLink').value || '#').trim();

                const card = document.createElement('div');
                card.className = 'project-card';
                if (link && link !== '#') {
                    card.setAttribute('data-dev-stashed-onclick', `window.location.href='${link.replace(/'/g, "\\'")}'`);
                }
                const coverStyle = uploaded ? `style="background-image: url('${uploaded.dataUrl}');"` : '';
                const coverAttr = uploaded ? `data-dev-upload-file="${uploaded.filename}"` : '';
                card.innerHTML = `
                    <div class="project-image project-image-cover" ${coverStyle} ${coverAttr}></div>
                    <div class="project-info">
                        <h3>${title}</h3>
                        <div class="project-roles"><span class="role role-solo">${role}</span></div>
                        <p>${desc}</p>
                        <a href="${link}" class="cta-btn cta-btn-sm">View Project</a>
                    </div>
                `;
                targetGrid.appendChild(card);
            } else if (t === 'skill-card') {
                const grid = document.querySelector('.skills-grid');
                if (!grid) { errBox.textContent = 'Could not find Skills grid.'; return; }
                const title = (fieldsBox.querySelector('#fTitle').value || 'New Skill').trim();
                const desc = (fieldsBox.querySelector('#fDesc').value || 'Skill description.').trim();
                const card = document.createElement('div');
                card.className = 'skill-card';
                card.innerHTML = `<h3>${title}</h3><p>${desc}</p>`;
                grid.appendChild(card);
            } else if (t === 'image-block') {
                if (!uploaded) { errBox.textContent = 'Please select an image to upload.'; return; }
                const cap = (fieldsBox.querySelector('#fCaption').value || '').trim();
                const wrap = document.createElement('div');
                wrap.className = 'dev-added-block';
                wrap.innerHTML = `
                    <img src="${uploaded.dataUrl}" alt="${cap || 'Uploaded image'}" class="cs-level-img" data-dev-upload-file="${uploaded.filename}" style="display:block;max-width:100%;margin:20px auto;border-radius:12px;">
                    ${cap ? `<p style="text-align:center;">${cap}</p>` : ''}
                `;
                const main = document.querySelector('main.case-study-content') || document.querySelector('#art-3d .container') || document.querySelector('footer');
                if (main.tagName === 'FOOTER') {
                    main.parentNode.insertBefore(wrap, main);
                } else {
                    main.appendChild(wrap);
                }
            } else {
                const title = (fieldsBox.querySelector('#fTitle').value || 'New Section').trim();
                const desc = (fieldsBox.querySelector('#fDesc').value || '').trim();
                const main = document.querySelector('main.case-study-content');
                if (main) {
                    const block = document.createElement('div');
                    block.className = 'dev-added-block';
                    block.innerHTML = `
                        <hr class="section-divider">
                        <h2>${title}</h2>
                        ${desc ? `<p>${desc}</p>` : ''}
                        ${uploaded ? `<p><img src="${uploaded.dataUrl}" alt="${title}" class="cs-level-img" data-dev-upload-file="${uploaded.filename}"></p>` : ''}
                    `;
                    main.appendChild(block);
                } else {
                    const sec = document.createElement('section');
                    sec.className = 'section dev-custom-section';
                    sec.innerHTML = `
                        <div class="container">
                            <h2 class="section-title">${title}</h2>
                            <div class="about-content">
                                ${desc ? `<p class="about-text">${desc}</p>` : ''}
                                ${uploaded ? `<img src="${uploaded.dataUrl}" alt="${title}" data-dev-upload-file="${uploaded.filename}" style="display:block;max-width:720px;width:100%;margin:25px auto 0;border-radius:12px;">` : ''}
                            </div>
                        </div>
                    `;
                    const footer = document.querySelector('footer');
                    footer.parentNode.insertBefore(sec, footer);
                }
            }

            closeModals();
            refreshEditableSurface();
            saveDraft();
            showToast('Added! Click <b>Publish</b> when ready to push live.');
        });
    }

    async function githubJson(url, token, options = {}) {
        const res = await fetch(url, {
            ...options,
            headers: {
                'Accept': 'application/vnd.github+json',
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                ...(options.headers || {})
            }
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data.message || `GitHub API error (${res.status})`);
        }
        return data;
    }

    function openPublishModal() {
        const savedToken = sessionStorage.getItem('devGithubToken') || '';
        const targetFile = getRepoFilePath();
        const uploadCount = Object.keys(pendingUploads).length;

        const modal = createModal(
            'Publish Edits to GitHub',
            `Commits <code>${targetFile}</code>${uploadCount ? ` and ${uploadCount} uploaded image(s)` : ''} to your repository.`,
            `<div class="dev-field">
                <label for="ghRepo">Repository (owner/name)</label>
                <input id="ghRepo" value="${DEFAULT_OWNER}/${DEFAULT_REPO}">
             </div>
             <div class="dev-field">
                <label for="ghBranch">Branch</label>
                <input id="ghBranch" value="${DEFAULT_BRANCH}">
             </div>
             <div class="dev-field">
                <label for="ghMessage">Commit Message</label>
                <input id="ghMessage" value="Update ${targetFile} via Developer Mode">
             </div>
             <div class="dev-field">
                <label for="ghToken">GitHub Personal Access Token</label>
                <input id="ghToken" type="password" value="${savedToken}" placeholder="ghp_... or github_pat_...">
             </div>
             <div class="dev-error" id="devPubError"></div>`,
            `<button type="button" class="dev-btn" id="devPubCancel">Cancel</button>
             <button type="button" class="dev-btn dev-btn-primary" id="devPubRun">Commit & Publish</button>`
        );

        modal.querySelector('#devPubCancel').addEventListener('click', closeModals);
        const runBtn = modal.querySelector('#devPubRun');
        const errBox = modal.querySelector('#devPubError');

        runBtn.addEventListener('click', async () => {
            errBox.textContent = '';
            const repoFull = modal.querySelector('#ghRepo').value.trim();
            const branch = modal.querySelector('#ghBranch').value.trim() || DEFAULT_BRANCH;
            const message = modal.querySelector('#ghMessage').value.trim() || `Update ${targetFile}`;
            const token = modal.querySelector('#ghToken').value.trim();

            const [owner, repo] = repoFull.split('/');
            if (!owner || !repo) { errBox.textContent = 'Enter repository as owner/name.'; return; }
            if (!token) { errBox.textContent = 'Enter a GitHub Personal Access Token with Contents write access.'; return; }

            sessionStorage.setItem('devGithubToken', token);
            runBtn.disabled = true;
            runBtn.textContent = 'Publishing...';

            try {
                const baseUrl = `https://api.github.com/repos/${owner}/${repo}`;
                const refData = await githubJson(`${baseUrl}/git/ref/heads/${branch}`, token);
                const latestCommitSha = refData.object.sha;

                const commitData = await githubJson(`${baseUrl}/git/commits/${latestCommitSha}`, token);
                const baseTreeSha = commitData.tree.sha;

                const treeItems = [];

                // Only upload images actually referenced in the serialized HTML
                const finalHtml = buildCleanPageHtml({ forPublish: true });
                for (const [filename, base64] of Object.entries(pendingUploads)) {
                    if (!finalHtml.includes(filename)) continue;
                    const blob = await githubJson(`${baseUrl}/git/blobs`, token, {
                        method: 'POST',
                        body: JSON.stringify({ content: base64, encoding: 'base64' })
                    });
                    treeItems.push({ path: filename, mode: '100644', type: 'blob', sha: blob.sha });
                }

                const htmlBlob = await githubJson(`${baseUrl}/git/blobs`, token, {
                    method: 'POST',
                    body: JSON.stringify({ content: finalHtml, encoding: 'utf-8' })
                });
                treeItems.push({ path: targetFile, mode: '100644', type: 'blob', sha: htmlBlob.sha });

                const newTree = await githubJson(`${baseUrl}/git/trees`, token, {
                    method: 'POST',
                    body: JSON.stringify({ base_tree: baseTreeSha, tree: treeItems })
                });

                const newCommit = await githubJson(`${baseUrl}/git/commits`, token, {
                    method: 'POST',
                    body: JSON.stringify({ message, tree: newTree.sha, parents: [latestCommitSha] })
                });

                await githubJson(`${baseUrl}/git/refs/heads/${branch}`, token, {
                    method: 'PATCH',
                    body: JSON.stringify({ sha: newCommit.sha })
                });

                pendingUploads = {};
                localStorage.removeItem(getDraftKey());
                closeModals();
                showToast(`Published! <a href="${newCommit.html_url}" target="_blank" rel="noopener noreferrer">View commit</a> (GitHub Pages updates in ~1 min).`, 8000);
            } catch (err) {
                errBox.textContent = err.message || 'Publish failed.';
                runBtn.disabled = false;
                runBtn.textContent = 'Commit & Publish';
            }
        });
    }

    function buildToolbar() {
        if (document.getElementById('devToolbar')) return;
        const bar = document.createElement('div');
        bar.id = 'devToolbar';
        bar.className = 'dev-toolbar';
        bar.setAttribute('data-dev-ui', 'true');
        bar.innerHTML = `
            <span class="dev-badge">Dev Mode</span>
            <button type="button" class="dev-btn" id="devBtnAdd">+ Add Stuff</button>
            <button type="button" class="dev-btn" id="devBtnUpload">Upload Image</button>
            <button type="button" class="dev-btn dev-btn-primary" id="devBtnPublish">Publish</button>
            <button type="button" class="dev-btn dev-btn-danger" id="devBtnDiscard">Discard Draft</button>
            <button type="button" class="dev-btn" id="devBtnExit">Exit</button>
        `;
        document.body.appendChild(bar);

        bar.querySelector('#devBtnAdd').addEventListener('click', openAddModal);
        bar.querySelector('#devBtnUpload').addEventListener('click', () => {
            triggerImageUpload(({ filename, dataUrl }) => {
                const wrap = document.createElement('div');
                wrap.className = 'dev-added-block';
                wrap.innerHTML = `<img src="${dataUrl}" alt="Uploaded image" class="cs-level-img" data-dev-upload-file="${filename}" style="display:block;max-width:720px;width:100%;margin:20px auto;border-radius:12px;">`;
                const main = document.querySelector('main.case-study-content') || document.querySelector('#art-3d .container') || document.querySelector('footer');
                if (main && main.tagName === 'FOOTER') {
                    main.parentNode.insertBefore(wrap, main);
                } else if (main) {
                    main.appendChild(wrap);
                }
                refreshEditableSurface();
                saveDraft();
                showToast(`Image uploaded (${filename}). You can also click any existing image to replace it.`, 4500);
            });
        });
        bar.querySelector('#devBtnPublish').addEventListener('click', openPublishModal);
        bar.querySelector('#devBtnDiscard').addEventListener('click', () => {
            localStorage.removeItem(getDraftKey());
            pendingUploads = {};
            window.location.reload();
        });
        bar.querySelector('#devBtnExit').addEventListener('click', exitDevMode);
    }

    function enterDevMode() {
        if (devModeActive) return;
        devModeActive = true;
        restoreDraftIfAny();
        document.body.classList.add('dev-mode-active');
        buildToolbar();
        refreshEditableSurface();
        showToast('Developer Mode enabled: click any text to edit, click any image to replace, or add & publish.', 4500);
    }

    function exitDevMode() {
        devModeActive = false;
        sessionStorage.removeItem('devModeUnlocked');
        document.body.classList.remove('dev-mode-active');
        document.querySelectorAll('[data-dev-ui="true"]').forEach(el => el.remove());
        document.querySelectorAll('[contenteditable]').forEach(el => el.removeAttribute('contenteditable'));
        document.querySelectorAll('[data-dev-replaceable]').forEach(el => {
            el.removeAttribute('data-dev-replaceable');
            if (el.getAttribute('title') === 'Click in Developer Mode to upload & replace image') {
                el.removeAttribute('title');
            }
        });
        document.querySelectorAll('.dev-removable').forEach(el => el.classList.remove('dev-removable'));
        document.querySelectorAll('[data-dev-stashed-onclick]').forEach(el => {
            el.setAttribute('onclick', el.getAttribute('data-dev-stashed-onclick'));
            el.removeAttribute('data-dev-stashed-onclick');
        });
        ensureSecretTriggerButton();
    }

    // Prevent link navigation while editing text in Dev Mode
    document.addEventListener('click', (e) => {
        if (!devModeActive) return;
        if (e.target.closest('[data-dev-ui="true"]') || e.target.closest('.navbar')) return;
        const link = e.target.closest('a');
        if (link) {
            e.preventDefault();
        }
    }, true);

    // Re-enter Dev Mode automatically on refresh if already unlocked in this tab session
    document.addEventListener('DOMContentLoaded', () => {
        if (sessionStorage.getItem('devModeUnlocked') === '1') {
            enterDevMode();
        }
    });
})();
