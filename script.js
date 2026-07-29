/**
 * 异环助手官网 - 交互脚本
 */

// 永不过期的回退入口。发布 API 仅做增强，失败时仍可进入正式发布页。
const RELEASES_URL = 'https://gitee.com/wangfuguiC/yufu-yihuan/releases';

// 滚动监听 - 导航高亮
function initScrollSpy() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links a');
    
    window.addEventListener('scroll', () => {
        let current = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            if (window.scrollY >= sectionTop) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

// 移动端菜单
function initMobileMenu() {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    
    if (!menuBtn || !navLinks) return;
    
    menuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('mobile-open');
        menuBtn.classList.toggle('active');
    });
    
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('mobile-open');
            menuBtn.classList.remove('active');
        });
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
        updateRelease(version, downloadUrl);
        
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
function updateRelease(version, downloadUrl) {
    const heroVersion = document.getElementById('hero-version');
    if (heroVersion && version) {
        heroVersion.textContent = `更新于 2026年7月20日 · 最新 ${version}`;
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
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// 页面加载完成
document.addEventListener('DOMContentLoaded', () => {
    initScrollSpy();
    initMobileMenu();
    initScrollAnimations();
    initFAQ();
    initSmoothScroll();
    
    // 获取最新版本号
    fetchLatestVersion();
});
