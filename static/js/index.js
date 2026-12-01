// Scroll to top functionality
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
}

// Show/hide scroll to top button
window.addEventListener('scroll', function() {
    const scrollButton = document.querySelector('.scroll-to-top');
    if (window.pageYOffset > 300) {
        scrollButton.classList.add('visible');
    } else {
        scrollButton.classList.remove('visible');
    }
});

const sectionLinks = Array.from(document.querySelectorAll('.project-nav a[href^="#"]'));
const sections = Array.from(document.querySelectorAll('main > section[id]'));
const linksBySection = new Map(sectionLinks.map((link) => [link.hash.slice(1), link]));

function updateCurrentSection() {
    const readingLine = 64;
    const activeSection = sections.find((section) => {
        const bounds = section.getBoundingClientRect();
        return bounds.top <= readingLine && bounds.bottom > readingLine;
    });
    const activeLink = linksBySection.get(activeSection?.id);

    for (const link of sectionLinks) {
        if (link === activeLink) {
            link.setAttribute('aria-current', 'location');
        } else {
            link.removeAttribute('aria-current');
        }
    }
}

window.addEventListener('scroll', updateCurrentSection, { passive: true });
window.addEventListener('resize', updateCurrentSection);
window.addEventListener('load', updateCurrentSection);
updateCurrentSection();

const resultsExplorer = document.querySelector('#results-explorer');

if (resultsExplorer) {
    const dataset = resultsExplorer.querySelector('#results-dataset');
    const metric = resultsExplorer.querySelector('#results-metric');
    const chart = resultsExplorer.querySelector('#results-chart');
    const methodColors = {
        'SIFT + RANSAC': 'sift',
        'SALAD': 'salad',
        'Standard hybrid': 'standard',
        'Adaptive hybrid': 'adaptive'
    };

    function renderResults() {
        const table = document.getElementById(dataset.value);
        const column = Number(metric.value);
        const isRuntime = column === 3;
        const results = Array.from(table.tBodies[0].rows, (row) => {
            const displayValue = row.cells[column].textContent.trim();
            return {
                method: row.cells[0].textContent.trim(),
                displayValue,
                value: Number(displayValue.replaceAll(',', ''))
            };
        });
        const maximum = isRuntime ? Math.max(...results.map((result) => result.value)) : 100;
        const scale = document.createElement('p');
        scale.className = 'results-scale';
        scale.textContent = isRuntime
            ? `0–${maximum.toLocaleString('en-US')} ms · Lower is better`
            : '0–100% · Higher is better';
        const bars = results.map(({ method, displayValue, value }) => {
            const row = document.createElement('div');
            row.className = 'results-bar-row';
            const label = document.createElement('span');
            label.textContent = method;
            const total = document.createElement('strong');
            total.textContent = displayValue + (isRuntime ? ' ms' : '%');
            const track = document.createElement('div');
            track.className = 'results-track';
            track.setAttribute('aria-hidden', 'true');
            const bar = document.createElement('div');
            bar.className = `results-bar is-${methodColors[method]}`;
            bar.style.width = `${100 * value / maximum}%`;
            track.append(bar);
            row.append(label, total, track);
            return row;
        });
        chart.replaceChildren(scale, ...bars);
    }

    dataset.addEventListener('change', renderResults);
    metric.addEventListener('change', renderResults);
    renderResults();
    resultsExplorer.hidden = false;
}
