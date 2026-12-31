/**
 * 异环助手官网 - 交互脚本
 */

// 永不过期的回退入口。发布 API 仅做增强，失败时仍可进入正式发布页。
const RELEASES_URL = 'https://gitee.com/wangfuguiC/yufu-yihuan/releases';

// 旧功能页与教程页的模块导航仍指向异环，返回首页可切换游戏。
function initNavigation() {
    const nav = document.querySelector('.nav');
    const navLinks = nav?.querySelector('.nav-links');
    if (!nav || !navLinks) return;

    const scriptElement = document.querySelector('script[src$="script.js"]');
    const scriptSource = scriptElement?.getAttribute('src') || '';
    const basePath = scriptSource.startsWith('../') ? '../' : '';
    const items = [
        ['返回首页', 'home'],
        ['自动钓鱼', 'fishing'],
        ['脚本录制', 'scripts'],
        ['闪避辅助', 'dodge'],
        ['超强音', 'music'],
        ['店长特供', 'shop'],
        ['格斗俱乐部', 'fight'],
        ['使用帮助', 'guide'],
        ['下载', 'download']
    ];

    navLinks.id = 'site-navigation';
    navLinks.innerHTML = items.map(([label, sectionId]) => {
        const href = sectionId === 'home' ? basePath + 'index.html' : (basePath ? '../yihuan.html#' : '#') + sectionId;
        return `<li><a href="${href}">${label}</a></li>`;
    }).join('');

    navLinks.querySelectorAll('a').forEach(link => {
        const linkUrl = new URL(link.href, window.location.href);
        if (linkUrl.pathname === window.location.pathname && linkUrl.hash === window.location.hash && linkUrl.hash) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'location');
        }
    });

    let menuButton = nav.querySelector('.mobile-menu-btn');
    if (!menuButton) {
        menuButton = document.createElement('button');
        menuButton.className = 'mobile-menu-btn';
        menuButton.type = 'button';
        menuButton.innerHTML = '<span></span><span></span><span></span>';
        nav.appendChild(menuButton);
    }
    menuButton.setAttribute('aria-label', '打开菜单');
    menuButton.setAttribute('aria-controls', navLinks.id);
    menuButton.setAttribute('aria-expanded', 'false');
}

// 移动端菜单
function initMobileMenu() {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    
    if (!menuBtn || !navLinks) return;
    
    menuBtn.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('mobile-open');
        menuBtn.classList.toggle('active', isOpen);
        menuBtn.setAttribute('aria-expanded', String(isOpen));
        menuBtn.setAttribute('aria-label', isOpen ? '关闭菜单' : '打开菜单');
    });
    
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('mobile-open');
            menuBtn.classList.remove('active');
            menuBtn.setAttribute('aria-expanded', 'false');
            menuBtn.setAttribute('aria-label', '打开菜单');
        });
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && navLinks.classList.contains('mobile-open')) {
            navLinks.classList.remove('mobile-open');
            menuBtn.classList.remove('active');
            menuBtn.setAttribute('aria-expanded', 'false');
            menuBtn.setAttribute('aria-label', '打开菜单');
            menuBtn.focus();
        }
    });
}

// 下载统计
function trackDownload() {
    console.log('下载按钮点击');
}

// 从 Gitee 获取最新版本号
async function fetchLatestVersion() {
    try {
        // 使用 Gitee API 获取最新 release
        const response = await fetch('https://gitee.com/api/v5/repos/wangfuguiC/yufu-yihuan/releases/latest');
        
        if (!response.ok) {
            throw new Error('获取版本失败');
        }
        
        const data = await response.json();
        const version = data.tag_name;
        const downloadUrl = buildDownloadUrl(version);
        updateRelease(version, downloadUrl, data.created_at);
        
    } catch (error) {
        console.log('无法获取发布信息，保留持续更新文案和正式发布页入口');
    }
}

// 发布约定：标签 vX.Y.Z 对应安装包 YUFU-YIHUANvX.Y.Z.exe。
// 由标签自动生成地址，发布新版本后无需修改网站。
function buildDownloadUrl(version) {
    if (!/^v\d+(?:\.\d+){2,3}$/.test(version)) {
        return RELEASES_URL;
    }

    const encodedVersion = encodeURIComponent(version);
    const fileName = encodeURIComponent(`YUFU-YIHUAN${version}.exe`);
    return `${RELEASES_URL}/download/${encodedVersion}/${fileName}`;
}

// 更新页面版本号
function updateRelease(version, downloadUrl, createdAt) {
    const heroVersion = document.getElementById('hero-version');
    if (heroVersion && version) {
        const releaseDate = createdAt ? new Date(createdAt) : null;
        const validDate = releaseDate && !Number.isNaN(releaseDate.getTime());

        if (validDate) {
            const displayFormatter = new Intl.DateTimeFormat('zh-CN', {
                timeZone: 'Asia/Shanghai',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            const isoFormatter = new Intl.DateTimeFormat('en-CA', {
                timeZone: 'Asia/Shanghai',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            });
            const dateText = displayFormatter.format(releaseDate);
            heroVersion.dateTime = isoFormatter.format(releaseDate);
            heroVersion.textContent = `最新 ${version} · 发布于 ${dateText}`;
        } else {
            heroVersion.textContent = `持续更新 · 最新 ${version}`;
        }
    }

    document.querySelectorAll('.js-download-link').forEach(link => {
        link.href = downloadUrl || RELEASES_URL;
    });
}

// 动画入场效果
function initScrollAnimations() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.feature-card, .faq-item').forEach(el => {
        el.classList.add('animate-ready');
        observer.observe(el);
    });
}

// FAQ 手风琴效果
function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        item.addEventListener('toggle', () => {
            if (item.open) {
                faqItems.forEach(other => {
                    if (other !== item && other.open) {
                        other.open = false;
                    }
                });
            }
        });
    });
}

// 平滑滚动
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                history.replaceState(null, '', href);

                if (this.closest('.nav-links')) {
                    document.querySelectorAll('.nav-links a').forEach(link => {
                        const isCurrent = link === this;
                        link.classList.toggle('active', isCurrent);
                        if (isCurrent) {
                            link.setAttribute('aria-current', 'location');
                        } else {
                            link.removeAttribute('aria-current');
                        }
                    });
                }
            }
        });
    });
}

// 页面加载完成
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initMobileMenu();
    initScrollAnimations();
    initFAQ();
    initSmoothScroll();
    
    // 获取最新版本号
    fetchLatestVersion();
});
