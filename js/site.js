/* 昼雨暗夜 · site interactions
 * - 移动端导航
 * - 顶栏滚动态
 * - 入场动效（尊重 prefers-reduced-motion）
 * - 章节阅读进度 / 键盘翻章
 * - 世界观目录高亮
 */
(function () {
    'use strict';

    var doc = document;
    var root = doc.documentElement;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    root.classList.add('js');

    /* ---------- signature decorations ---------- */
    var decor = doc.createElement('div');
    decor.className = 'site-decor';
    decor.setAttribute('aria-hidden', 'true');
    decor.innerHTML = '<span class="site-decor__mark site-decor__mark--blue"></span><span class="site-decor__mark site-decor__mark--huimo"></span>';
    doc.body.appendChild(decor);

    /* ---------- header scroll state ---------- */
    var header = doc.querySelector('[data-header]');
    var progress = doc.querySelector('[data-progress]');

    function onScroll() {
        var y = window.pageYOffset || root.scrollTop || 0;

        if (header) {
            header.classList.toggle('is-scrolled', y > 24);
        }

        if (progress) {
            var height = doc.documentElement.scrollHeight - window.innerHeight;
            var ratio = height > 0 ? Math.min(1, Math.max(0, y / height)) : 0;
            progress.style.width = (ratio * 100).toFixed(3) + '%';
        }

    }

    var ticking = false;
    window.addEventListener('scroll', function () {
        if (!ticking) {
            window.requestAnimationFrame(function () {
                onScroll();
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
    onScroll();

    /* ---------- mobile navigation ---------- */
    var toggle = doc.querySelector('[data-nav-toggle]');
    var nav = doc.querySelector('[data-nav]');

    function setNav(open) {
        if (!nav || !toggle) return;
        nav.classList.toggle('is-open', open);
        toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        doc.body.classList.toggle('nav-open', open);
        if (open) {
            var first = nav.querySelector('a');
            if (first) first.focus({ preventScroll: true });
        }
    }

    if (toggle && nav) {
        toggle.addEventListener('click', function () {
            setNav(toggle.getAttribute('aria-expanded') !== 'true');
        });

        nav.addEventListener('click', function (event) {
            if (event.target.closest('a')) setNav(false);
        });

        doc.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && nav.classList.contains('is-open')) {
                setNav(false);
                toggle.focus();
            }
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth > 980) setNav(false);
        });
    }

    /* ---------- 站点及章节搜索 ---------- */
    var search = doc.querySelector('[data-search]');
    if (search && window.HTMLDialogElement) {
        var base = new URL('.', search.href);
        var entries = [
            ['世界设定', 'world/index.html'], ['位面档案', 'world/lore.html#planes'],
            ['角色 · 灰漠', 'characters/huimo.html'], ['角色 · 兀凌·韫', 'characters/wuling.html'],
            ['角色总览', 'characters/index.html'], ['小说 · 旅途', 'novel.html'],
            ['章节目录', 'stories/index.html'], ['毛五 · 照片', 'maowu.html'],
            ['稿件及周边', 'works.html'], ['留言板', 'guestbook.html'],
            ['友情链接', 'links.html'], ['关于与授权', 'about.html']
        ].concat(window.dayrainChapters || []);
        var finder = doc.createElement('dialog');
        finder.className = 'finder';
        finder.setAttribute('aria-label', '搜索档案');
        finder.innerHTML = '<form><input type="search" aria-label="搜索栏目、角色或章节" placeholder="搜索栏目、角色或章节" autofocus><button type="button">关闭</button></form><div class="finder__list"></div>';
        doc.body.appendChild(finder);
        var query = finder.querySelector('input');
        var results = finder.querySelector('.finder__list');
        function filterEntries() {
            var term = query.value.trim();
            results.replaceChildren();
            entries.forEach(function (entry) {
                if (!entry[0].includes(term) && !entry[1].includes(term.toLowerCase())) return;
                var link = doc.createElement('a');
                link.href = new URL(entry[1], base);
                link.textContent = entry[0];
                results.appendChild(link);
            });
            if (!results.firstChild) results.textContent = '没有找到匹配的栏目、角色或章节。';
            results.scrollTop = 0;
        }
        search.addEventListener('click', function (event) {
            event.preventDefault();
            if (toggle && toggle.offsetWidth) toggle.focus();
            query.value = '';
            filterEntries();
            finder.showModal();
        });
        query.addEventListener('input', filterEntries);
        finder.querySelector('button').onclick = function () { finder.close(); };
        finder.querySelector('form').onsubmit = function (event) {
            event.preventDefault();
            if (results.firstElementChild) results.firstElementChild.click();
        };
        results.addEventListener('click', function () { finder.close(); });
        finder.addEventListener('keydown', function (event) { event.stopPropagation(); });
    }

    /* ---------- reveal on scroll ---------- */
    var revealItems = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));

    if (reduceMotion || !('IntersectionObserver' in window)) {
        revealItems.forEach(function (item) { item.classList.add('is-in'); });
    } else {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-in');
                    observer.unobserve(entry.target);
                }
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

        revealItems.forEach(function (item) { observer.observe(item); });
    }

    /* ---------- keyboard chapter navigation ---------- */
    var prev = doc.querySelector('[data-chapter-prev]');
    var next = doc.querySelector('[data-chapter-next]');

    if (prev || next) {
        doc.addEventListener('keydown', function (event) {
            var tag = (event.target.tagName || '').toLowerCase();
            if (tag === 'input' || tag === 'textarea' || tag === 'select' || event.metaKey || event.ctrlKey || event.altKey) return;

            if (event.key === 'ArrowLeft' && prev) {
                window.location.href = prev.getAttribute('href');
            } else if (event.key === 'ArrowRight' && next) {
                window.location.href = next.getAttribute('href');
            }
        });
    }

    /* ---------- lore table of contents ---------- */
    var tocLinks = Array.prototype.slice.call(doc.querySelectorAll('[data-toc] a[href^="#"]'));
    var sections = tocLinks
        .map(function (link) { return doc.querySelector(link.getAttribute('href')); })
        .filter(Boolean);

    if (tocLinks.length && sections.length) {
        var updateToc = function () {
            var offset = (header ? header.offsetHeight : 0) + 96;
            var current = sections[0];

            sections.forEach(function (section) {
                if (section.getBoundingClientRect().top <= offset) current = section;
            });

            tocLinks.forEach(function (link) {
                link.classList.toggle('is-active', link.getAttribute('href') === '#' + current.id);
            });
        };

        window.addEventListener('scroll', updateToc, { passive: true });
        window.addEventListener('resize', updateToc);
        updateToc();
    }

    /* ---------- photo lightbox ---------- */
    var photoButtons = Array.prototype.slice.call(doc.querySelectorAll('[data-photo]'));
    var photoDialog = doc.getElementById('photo-dialog');

    if (photoButtons.length && photoDialog && typeof photoDialog.showModal === 'function') {
        var photoImage = photoDialog.querySelector('img');
        var photoCaption = photoDialog.querySelector('[data-photo-caption]');
        var photoClose = photoDialog.querySelector('[data-photo-close]');

        photoButtons.forEach(function (button) {
            button.addEventListener('click', function () {
                var src = button.getAttribute('data-full');
                var caption = button.getAttribute('data-caption') || '';
                if (!src) return;

                if (photoImage) {
                    photoImage.src = src;
                    photoImage.alt = caption;
                }
                if (photoCaption) photoCaption.textContent = caption;

                photoDialog.showModal();
                doc.body.classList.add('preview-open');
            });
        });

        function closePhoto() {
            photoDialog.close();
            doc.body.classList.remove('preview-open');
        }

        if (photoClose) photoClose.addEventListener('click', closePhoto);
        photoDialog.addEventListener('click', function (event) {
            if (event.target === photoDialog) closePhoto();
        });
        photoDialog.addEventListener('close', function () {
            doc.body.classList.remove('preview-open');
        });
    } else if (photoButtons.length) {
        photoButtons.forEach(function (button) {
            button.addEventListener('click', function () {
                var src = button.getAttribute('data-full');
                if (src) window.open(src, '_blank', 'noopener');
            });
        });
    }

    /* ---------- copy social IDs ---------- */
    var copyButtons = Array.prototype.slice.call(doc.querySelectorAll('[data-copy]'));

    copyButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            var value = button.getAttribute('data-copy');
            var label = button.querySelector('[data-copy-label]');
            if (!value) return;

            function done() {
                button.classList.add('is-copied');
                if (label) {
                    if (!label.getAttribute('data-original')) {
                        label.setAttribute('data-original', label.textContent);
                    }
                    label.textContent = '已复制';
                }
                window.setTimeout(function () {
                    button.classList.remove('is-copied');
                    if (label) label.textContent = label.getAttribute('data-original') || '点击复制微信号';
                }, 1800);
            }

            function fallback() {
                var area = doc.createElement('textarea');
                area.value = value;
                area.setAttribute('readonly', '');
                area.style.position = 'fixed';
                area.style.opacity = '0';
                doc.body.appendChild(area);
                area.select();
                try { doc.execCommand('copy'); } catch (error) { /* noop */ }
                doc.body.removeChild(area);
                done();
            }

            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(value).then(done).catch(fallback);
            } else {
                fallback();
            }
        });
    });
})();
