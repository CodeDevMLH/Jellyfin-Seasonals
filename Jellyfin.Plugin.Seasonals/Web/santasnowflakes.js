const santaConfig = window.SeasonalsPluginConfig?.Santa || {};
const snowflakesConfig = window.SeasonalsPluginConfig?.Snowflakes || {};

const santaIsFlying = santaConfig.EnableSanta !== undefined ? santaConfig.EnableSanta : true; // enable/disable santa
const santaSpeed = santaConfig.SantaSpeed !== undefined ? santaConfig.SantaSpeed : 10; // speed of santa in seconds
const santaSpeedMobile = santaConfig.SantaSpeedMobile !== undefined ? santaConfig.SantaSpeedMobile : 8; // speed of santa on mobile devices in seconds
const maxSantaRestTime = santaConfig.MaxSantaRestTime !== undefined ? santaConfig.MaxSantaRestTime : 8; // maximum time santa rests in seconds
const minSantaRestTime = santaConfig.MinSantaRestTime !== undefined ? santaConfig.MinSantaRestTime : 3; // minimum time santa rests in seconds
const maxPresentFallSpeed = santaConfig.MaxPresentFallSpeed !== undefined ? santaConfig.MaxPresentFallSpeed : 5; // maximum speed of falling presents in seconds
const minPresentFallSpeed = santaConfig.MinPresentFallSpeed !== undefined ? santaConfig.MinPresentFallSpeed : 2; // minimum speed of falling presents in seconds

const enableSnowflakes = snowflakesConfig.EnableSnowflakes !== undefined ? snowflakesConfig.EnableSnowflakes : true; // enable/disable snowflakes
const snowflakeCount = snowflakesConfig.SnowflakeCount !== undefined ? snowflakesConfig.SnowflakeCount : 25; // count of snowflakes
const snowflakeCountMobile = snowflakesConfig.SnowflakeCountMobile !== undefined ? snowflakesConfig.SnowflakeCountMobile : 10; // count of snowflakes on mobile
const enableColoredSnowflakes = snowflakesConfig.EnableColoredSnowflakes !== undefined ? snowflakesConfig.EnableColoredSnowflakes : true; // enable/disable colored snowflakes
const enableDifferentDuration = snowflakesConfig.EnableDifferentDuration !== undefined ? snowflakesConfig.EnableDifferentDuration : true; // enable different durations

const snowflakeSymbols = ['❅', '❆'];
const snowflakeSymbolsColored = ['❅', '❆', '❄'];

// credits: flaticon.com
const presentImages = [
    '../Seasonals/Resources/santa_images/gift1.png',
    '../Seasonals/Resources/santa_images/gift2.png',
    '../Seasonals/Resources/santa_images/gift3.png',
    '../Seasonals/Resources/santa_images/gift4.png',
    '../Seasonals/Resources/santa_images/gift5.png',
    '../Seasonals/Resources/santa_images/gift6.png',
    '../Seasonals/Resources/santa_images/gift7.png',
    '../Seasonals/Resources/santa_images/gift8.png',
];

// credits: https://www.animatedimages.org/img-animated-santa-claus-image-0420-85884.htm
const santaImage = '../Seasonals/Resources/santa_images/santa.gif';

let msgPrinted = false; // flag to prevent multiple console messages
let isMobile = false; // flag to detect mobile devices
let animationFrameIdSanta = null; // ID of the animation frame for santa
let santaRestTimeout = null; // timeout ID for santa rest period
let santaActive = false; // tracks whether santa animation loop is running

// function to check and control visibility of santa & snowflakes
function toggleSantaSnowflakes() {
    const container = document.querySelector('.santasnowflakes-container');
    if (!container) return;

    const videoPlayer = document.querySelector('.videoPlayerContainer:not(.hide)') ||
        window.location.href.includes('/video');
    const trailerPlayer = document.querySelector('.youtubePlayerContainer:not(.hide)');
    const isDashboard = document.body.classList.contains('dashboardDocument');
    const isPreferences = window.location.href.includes('mypreferences') || !!document.querySelector('#myPreferencesMenuPage');

    // hide if video/trailer player is active or dashboard is visible
    if (videoPlayer || trailerPlayer || isDashboard || isPreferences) {
        container.style.display = 'none';
        stopSantaAnimation();
        if (!msgPrinted) {
            console.log('🎉 Seasonals: Santa & Snowflakes hidden');
            msgPrinted = true;
        }
    } else {
        container.style.display = 'block';
        if (santaIsFlying && !santaActive) {
            animateSanta();
        }
        if (msgPrinted) {
            console.log('🎉 Seasonals: Santa & Snowflakes visible');
            msgPrinted = false;
        }
    }
}

// observe changes in the DOM
const observer = new MutationObserver(toggleSantaSnowflakes);
observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true
});

function initSnowflakes(container, count) {
    if (!enableSnowflakes) return;

    for (let i = 0; i < count; i++) {
        const snowflake = document.createElement('div');
        snowflake.classList.add('snowflake');

        if (enableColoredSnowflakes) {
            snowflake.textContent = snowflakeSymbolsColored[Math.floor(Math.random() * snowflakeSymbolsColored.length)];
        } else {
            snowflake.textContent = snowflakeSymbols[Math.floor(Math.random() * snowflakeSymbols.length)];
        }

        const randomLeft = Math.random() * 100; // position (0% to 100%)
        const randomAnimationDelay = -(Math.random() * 14); // delay (-14s to 0s)
        const randomAnimationDelay2 = -(Math.random() * 5); // delay (-5s to 0s)

        snowflake.style.left = `${randomLeft}%`;
        snowflake.style.animationDelay = `${randomAnimationDelay}s, ${randomAnimationDelay2}s`;

        if (enableDifferentDuration) {
            const randomAnimationDuration = Math.random() * 14 + 10; // duration (10s to 24s)
            const randomAnimationDuration2 = Math.random() * 5 + 3; // duration (3s to 8s)
            snowflake.style.animationDuration = `${randomAnimationDuration}s, ${randomAnimationDuration2}s`;
        }

        container.appendChild(snowflake);
    }
}

function createSantaElement(container) {
    if (container.querySelector('.santa')) return;
    const santa = document.createElement('img');
    santa.src = santaImage;
    santa.classList.add('santa');
    container.appendChild(santa);
}

function dropPresent(santa, fromLeft) {
    if (!santa.parentElement) return;
    const presentSrc = presentImages[Math.floor(Math.random() * presentImages.length)];
    const present = document.createElement('img');
    present.src = presentSrc;
    present.classList.add('present');
    santa.parentElement.appendChild(present);

    const santaRect = santa.getBoundingClientRect();
    present.style.left = fromLeft ? `${santaRect.left}px` : `${santaRect.left + santaRect.width - 15}px`;
    present.style.top = `${santaRect.bottom - 50}px`;

    const duration = Math.random() * (maxPresentFallSpeed - minPresentFallSpeed) + minPresentFallSpeed;
    present.style.transition = `top ${duration}s linear`;
    requestAnimationFrame(() => {
        present.style.top = `${window.innerHeight}px`;
    });

    present.addEventListener('transitionend', () => {
        present.remove();
    });
}

function reloadSantaGif(santa) {
    const src = santa.src;
    santa.src = '';
    santa.src = src;
}

function stopSantaAnimation() {
    santaActive = false;
    if (animationFrameIdSanta) {
        cancelAnimationFrame(animationFrameIdSanta);
        animationFrameIdSanta = null;
    }
    if (santaRestTimeout) {
        clearTimeout(santaRestTimeout);
        santaRestTimeout = null;
    }
}

function animateSanta() {
    const container = document.querySelector('.santasnowflakes-container');
    const santa = container ? container.querySelector('.santa') : null;
    if (!santa || santaActive) return;

    santaActive = true;

    function startAnimation() {
        if (!santaActive || !document.body.contains(santa)) {
            santaActive = false;
            return;
        }

        const santaHeight = santa.offsetHeight;
        if (santaHeight === 0) {
            santaRestTimeout = setTimeout(startAnimation, 100);
            return;
        }

        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        const fromLeft = Math.random() < 0.5;
        const startX = fromLeft ? -220 : screenWidth + 220;
        const endX = fromLeft ? screenWidth + 220 : -220;
        const startY = Math.random() * (screenHeight / 5) + santaHeight;
        const endY = Math.random() * (screenHeight / 5) + santaHeight;
        const angle = Math.random() * 16 - 8;

        santa.style.left = `${startX}px`;
        santa.style.top = `${startY}px`;
        santa.style.transform = `rotate(${angle}deg) ${fromLeft ? 'scaleX(-1)' : 'scaleX(1)'}`;

        const duration = (isMobile ? santaSpeedMobile : santaSpeed) * 1000;
        const deltaX = endX - startX;
        const deltaY = endY - startY;
        const startTime = performance.now();

        function move() {
            if (!santaActive || !document.body.contains(santa)) {
                santaActive = false;
                return;
            }

            const currentTime = performance.now();
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            const currentY = startY + deltaY * progress - 50 * Math.sin(progress * Math.PI);
            santa.style.left = `${startX + deltaX * progress}px`;
            santa.style.top = `${currentY}px`;

            if (Math.random() < 0.05) {
                dropPresent(santa, fromLeft);
            }

            if (progress < 1) {
                animationFrameIdSanta = requestAnimationFrame(move);
            } else {
                const pause = Math.random() * ((maxSantaRestTime - minSantaRestTime) * 1000) + minSantaRestTime * 1000;
                santaRestTimeout = setTimeout(() => {
                    santaActive = false;
                    if (document.body.contains(santa)) animateSanta();
                }, pause);
            }
        }

        animationFrameIdSanta = requestAnimationFrame(move);
    }

    reloadSantaGif(santa);
    startAnimation();
}

function initializeSantaSnowflakes() {
    if (!santaIsFlying && !enableSnowflakes) return;

    let container = document.querySelector('.santasnowflakes-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'santasnowflakes-container';
        container.setAttribute('aria-hidden', 'true');
        document.body.appendChild(container);
    }

    isMobile = window.matchMedia('only screen and (max-width: 768px)').matches;
    const count = isMobile ? snowflakeCountMobile : snowflakeCount;

    initSnowflakes(container, count);
    if (santaIsFlying) {
        createSantaElement(container);
    }
    toggleSantaSnowflakes();
}

initializeSantaSnowflakes();
