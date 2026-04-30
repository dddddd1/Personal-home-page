(function() {
    'use strict';

    var THEME_KEY = 'personal-home-theme';
    var DEFAULT_THEME = 'light';
    var initialized = false;

    var sidebarState = {
        isOpen: false,
        isAnimating: false,
        sidebar: null,
        overlay: null,
        toggleBtn: null,
        menuIcon: null
    };

    function getStoredTheme() {
        return localStorage.getItem(THEME_KEY) || DEFAULT_THEME;
    }

    function setStoredTheme(theme) {
        localStorage.setItem(THEME_KEY, theme);
    }

    function applyTheme(theme) {
        var html = document.documentElement;
        if (theme === 'dark') {
            html.classList.add('dark-theme');
            html.classList.remove('light-theme');
        } else {
            html.classList.add('light-theme');
            html.classList.remove('dark-theme');
        }
        setStoredTheme(theme);
        updateThemeToggleButton(theme);
    }

    function updateThemeToggleButton(theme) {
        var toggleBtn = document.getElementById('theme-toggle');
        if (toggleBtn) {
            var icon = toggleBtn.querySelector('.theme-icon');
            if (icon) {
                icon.textContent = theme === 'dark' ? '☀️' : '🌙';
            }
            toggleBtn.title = theme === 'dark' ? '切换到亮色模式' : '切换到暗色模式';
        }
    }

    function toggleTheme() {
        var currentTheme = getStoredTheme();
        var newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme);
    }

    function createThemeToggleButton() {
        var existingBtn = document.getElementById('theme-toggle');
        if (existingBtn) return;

        var btn = document.createElement('button');
        btn.id = 'theme-toggle';
        btn.className = 'theme-toggle-btn';
        btn.title = '切换主题';
        btn.innerHTML = '<span class="theme-icon">🌙</span>';
        
        function handleThemeToggle(e) {
            if (e) {
                e.preventDefault();
                e.stopPropagation();
            }
            toggleTheme();
        }
        
        btn.addEventListener('click', handleThemeToggle);
        btn.addEventListener('touchstart', handleThemeToggle, { passive: false });
        
        document.body.appendChild(btn);
    }

    function createWatermark() {
        var existingCanvas = document.getElementById('watermark-canvas');
        if (existingCanvas) return;

        var canvas = document.createElement('canvas');
        canvas.id = 'watermark-canvas';
        canvas.style.position = 'fixed';
        canvas.style.top = '0';
        canvas.style.left = '0';
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.pointerEvents = 'none';
        canvas.style.zIndex = '9999';
        document.body.appendChild(canvas);

        function drawWatermark() {
            var ctx = canvas.getContext('2d');
            var dpr = window.devicePixelRatio || 1;
            var rect = canvas.getBoundingClientRect();

            canvas.width = rect.width * dpr;
            canvas.height = rect.height * dpr;
            ctx.scale(dpr, dpr);

            ctx.clearRect(0, 0, rect.width, rect.height);

            var watermarkText = 'Chien_W 个人主页';
            var fontSize = 16;
            var rotation = -30 * Math.PI / 180;
            var isDark = document.documentElement.classList.contains('dark-theme');
            var textColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)';

            ctx.font = fontSize + 'px Arial, sans-serif';
            ctx.fillStyle = textColor;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            var textWidth = ctx.measureText(watermarkText).width;
            var spacingX = textWidth + 120;
            var spacingY = 80;

            for (var y = -spacingY; y < rect.height + spacingY; y += spacingY) {
                for (var x = -spacingX; x < rect.width + spacingX; x += spacingX) {
                    ctx.save();
                    ctx.translate(x, y);
                    ctx.rotate(rotation);
                    ctx.fillText(watermarkText, 0, 0);
                    ctx.restore();
                }
            }
        }

        drawWatermark();
        window.addEventListener('resize', drawWatermark);

        var observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.attributeName === 'class') {
                    drawWatermark();
                }
            });
        });
        observer.observe(document.documentElement, { attributes: true });

        window.watermarkRedraw = drawWatermark;
    }

    function disableCopyAndSelect() {
        document.addEventListener('contextmenu', function(e) {
            e.preventDefault();
            return false;
        });

        document.addEventListener('selectstart', function(e) {
            e.preventDefault();
            return false;
        });

        document.addEventListener('copy', function(e) {
            e.preventDefault();
            return false;
        });

        document.addEventListener('dragstart', function(e) {
            e.preventDefault();
            return false;
        });

        document.addEventListener('keydown', function(e) {
            if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'C')) {
                e.preventDefault();
                return false;
            }
            if ((e.ctrlKey || e.metaKey) && (e.key === 'u' || e.key === 'U')) {
                e.preventDefault();
                return false;
            }
            if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
                e.preventDefault();
                return false;
            }
            if (e.key === 'F12') {
                e.preventDefault();
                return false;
            }
        });

        var style = document.createElement('style');
        style.textContent = [
            '* {',
            '  -webkit-user-select: none;',
            '  -moz-user-select: none;',
            '  -ms-user-select: none;',
            '  user-select: none;',
            '}',
            'input, textarea, [contenteditable] {',
            '  -webkit-user-select: text;',
            '  -moz-user-select: text;',
            '  -ms-user-select: text;',
            '  user-select: text;',
            '}'
        ].join('\n');
        document.head.appendChild(style);
    }

    function initSidebarToggle() {
        var menuBtn = document.querySelector('.btn-mobile-menu__icon');
        var closeBtn = document.querySelector('.btn-mobile-close__icon');
        var navigationWrapper = document.querySelector('.navigation-wrapper');

        if (!menuBtn || !navigationWrapper) return;

        function toggleSidebar() {
            if (navigationWrapper.classList.contains('visible')) {
                navigationWrapper.classList.remove('visible', 'animated', 'bounceInDown');
                navigationWrapper.classList.add('animated', 'bounceOutUp');
            } else {
                navigationWrapper.classList.remove('animated', 'bounceOutUp');
                navigationWrapper.classList.add('visible', 'animated', 'bounceInDown');
            }

            if (menuBtn) {
                menuBtn.classList.toggle('hidden');
            }
            if (closeBtn) {
                closeBtn.classList.toggle('hidden');
            }
        }

        if (menuBtn) {
            menuBtn.addEventListener('click', toggleSidebar);
        }
        if (closeBtn) {
            closeBtn.addEventListener('click', toggleSidebar);
        }
    }

    function openSidebar() {
        if (sidebarState.isOpen || sidebarState.isAnimating) return;
        if (!sidebarState.sidebar) return;

        sidebarState.isAnimating = true;
        sidebarState.isOpen = true;

        sidebarState.sidebar.style.transform = 'translateX(0)';
        
        if (sidebarState.overlay) {
            sidebarState.overlay.style.display = 'block';
            setTimeout(function() {
                if (sidebarState.overlay) {
                    sidebarState.overlay.style.opacity = '1';
                }
            }, 10);
        }

        if (sidebarState.menuIcon) {
            sidebarState.menuIcon.textContent = '✕';
        }

        setTimeout(function() {
            sidebarState.isAnimating = false;
        }, 350);
    }

    function closeSidebar() {
        if (!sidebarState.isOpen || sidebarState.isAnimating) return;
        if (!sidebarState.sidebar) return;

        sidebarState.isAnimating = true;
        sidebarState.isOpen = false;

        sidebarState.sidebar.style.transform = 'translateX(-100%)';
        
        if (sidebarState.overlay) {
            sidebarState.overlay.style.opacity = '0';
            setTimeout(function() {
                if (sidebarState.overlay) {
                    sidebarState.overlay.style.display = 'none';
                }
            }, 300);
        }

        if (sidebarState.menuIcon) {
            sidebarState.menuIcon.textContent = '☰';
        }

        setTimeout(function() {
            sidebarState.isAnimating = false;
        }, 350);
    }

    function toggleSidebarState(e) {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }

        if (sidebarState.isOpen) {
            closeSidebar();
        } else {
            openSidebar();
        }
    }

    function initMobileSidebar() {
        var sidebar = document.querySelector('.sidebar');
        if (!sidebar) return;

        var toggleBtn = document.getElementById('sidebar-toggle');
        if (toggleBtn) return;

        var isMobile = window.innerWidth <= 900;

        if (isMobile) {
            sidebarState.sidebar = sidebar;

            var btn = document.createElement('button');
            btn.id = 'sidebar-toggle';
            btn.className = 'mobile-sidebar-toggle';
            btn.innerHTML = '<span class="menu-icon">☰</span>';
            btn.style.position = 'fixed';
            btn.style.top = '15px';
            btn.style.right = '15px';
            btn.style.zIndex = '9998';
            btn.style.width = '50px';
            btn.style.height = '50px';
            btn.style.borderRadius = '50%';
            btn.style.border = 'none';
            btn.style.background = 'rgba(75, 75, 75, 0.95)';
            btn.style.color = '#fff';
            btn.style.fontSize = '24px';
            btn.style.cursor = 'pointer';
            btn.style.display = 'flex';
            btn.style.alignItems = 'center';
            btn.style.justifyContent = 'center';
            btn.style.boxShadow = '0 2px 10px rgba(0,0,0,0.3)';
            btn.style.transition = 'transform 0.3s ease';
            btn.style.webkitTapHighlightColor = 'transparent';

            sidebarState.toggleBtn = btn;
            sidebarState.menuIcon = btn.querySelector('.menu-icon');

            document.body.appendChild(btn);

            sidebar.style.transform = 'translateX(-100%)';
            sidebar.style.transition = 'transform 0.3s ease';
            sidebar.style.zIndex = '9997';

            var overlay = document.createElement('div');
            overlay.id = 'sidebar-overlay';
            overlay.style.position = 'fixed';
            overlay.style.top = '0';
            overlay.style.left = '0';
            overlay.style.width = '100%';
            overlay.style.height = '100%';
            overlay.style.background = 'rgba(0,0,0,0.5)';
            overlay.style.zIndex = '9996';
            overlay.style.display = 'none';
            overlay.style.opacity = '0';
            overlay.style.transition = 'opacity 0.3s ease';
            overlay.style.webkitTapHighlightColor = 'transparent';
            document.body.appendChild(overlay);

            sidebarState.overlay = overlay;

            btn.addEventListener('click', toggleSidebarState);
            overlay.addEventListener('click', toggleSidebarState);

            var touchStartTime = 0;
            var touchStartX = 0;
            var touchStartY = 0;

            function handleTouchStart(e) {
                touchStartTime = Date.now();
                if (e.touches && e.touches.length > 0) {
                    touchStartX = e.touches[0].clientX;
                    touchStartY = e.touches[0].clientY;
                }
            }

            function handleTouchEnd(e) {
                var touchEndTime = Date.now();
                var touchDuration = touchEndTime - touchStartTime;
                
                var touchEndX = touchStartX;
                var touchEndY = touchStartY;
                
                if (e.changedTouches && e.changedTouches.length > 0) {
                    touchEndX = e.changedTouches[0].clientX;
                    touchEndY = e.changedTouches[0].clientY;
                }

                var deltaX = Math.abs(touchEndX - touchStartX);
                var deltaY = Math.abs(touchEndY - touchStartY);

                if (touchDuration < 300 && deltaX < 10 && deltaY < 10) {
                    toggleSidebarState(e);
                }
            }

            btn.addEventListener('touchstart', handleTouchStart, { passive: true });
            btn.addEventListener('touchend', handleTouchEnd, { passive: true });
            
            overlay.addEventListener('touchstart', handleTouchStart, { passive: true });
            overlay.addEventListener('touchend', handleTouchEnd, { passive: true });

            function handleResize() {
                if (window.innerWidth > 900) {
                    sidebar.style.transform = '';
                    sidebarState.isOpen = false;
                    if (overlay) {
                        overlay.style.display = 'none';
                        overlay.style.opacity = '0';
                    }
                    if (btn) {
                        btn.style.display = 'none';
                        sidebarState.menuIcon.textContent = '☰';
                    }
                } else {
                    if (btn) {
                        btn.style.display = 'flex';
                    }
                    if (!sidebarState.isOpen) {
                        sidebar.style.transform = 'translateX(-100%)';
                    }
                }
            }

            window.addEventListener('resize', handleResize);
        }
    }

    function init() {
        if (initialized) return;
        initialized = true;

        var currentTheme = getStoredTheme();
        applyTheme(currentTheme);
        createThemeToggleButton();
        createWatermark();
        disableCopyAndSelect();
        initSidebarToggle();
        initMobileSidebar();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
