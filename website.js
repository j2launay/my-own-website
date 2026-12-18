// =============================================
// DARK / LIGHT THEME TOGGLE
// =============================================
(function () {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark-mode');
        document.addEventListener('DOMContentLoaded', () => {
            document.body.classList.add('dark-mode');
        });
    }
})();

document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('theme-toggle');
    const icon = btn && btn.querySelector('.theme-icon');

    // Sync theme on load
    const isDark = document.documentElement.classList.contains('dark-mode');
    if (isDark) document.body.classList.add('dark-mode');
    if (icon) icon.textContent = isDark ? '☀️' : '🌙';

    if (btn) {
        btn.addEventListener('click', () => {
            const currentlyDark = document.body.classList.toggle('dark-mode');
            document.documentElement.classList.toggle('dark-mode', currentlyDark);
            localStorage.setItem('theme', currentlyDark ? 'dark' : 'light');
            if (icon) icon.textContent = currentlyDark ? '☀️' : '🌙';
            document.dispatchEvent(new CustomEvent('themechange', { detail: { dark: currentlyDark } }));
        });
    }

    // Contact form AJAX handling
    const contactForm = document.querySelector('form[name="contact"]');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(contactForm);
            const params = new URLSearchParams(formData);
            if (!params.has('form-name')) {
                params.append('form-name', 'contact');
            }

            const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.protocol === 'file:';

            if (isLocal) {
                console.log('Form data captured (Local Simulation):', Object.fromEntries(formData));
                contactForm.innerHTML = `
                    <div class="form-success">
                        <h3>Success (Local Simulation) ✨</h3>
                        <p>Note: Netlify forms only function on the live site. Locally, we simulate a successful submission.</p>
                        <button onclick="location.reload()" class="btn btn-secondary" style="margin-top: 1rem;">Send another</button>
                    </div>
                `;
                return;
            }

            try {
                const response = await fetch('/', {
                    method: 'POST',
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body: params.toString()
                });

                if (response.ok) {
                    if (typeof window.trackEvent === 'function') {
                        window.trackEvent('contact_submit', 'success');
                    }
                    contactForm.innerHTML = `
                        <div class="form-success">
                            <h3>Message Sent! 🚀</h3>
                            <p>Thank you for reaching out, Julien will get back to you soon.</p>
                        </div>
                    `;
                } else {
                    throw new Error('Submission failed');
                }
            } catch (error) {
                contactForm.innerHTML = `
                    <div class="form-error">
                        <h3>Oops! Submission failed ❌</h3>
                        <p>There was an issue sending your message. Please try emailing directly at: <a href="mailto:juliendelaunay35000@gmail.com">juliendelaunay35000@gmail.com</a></p>
                    </div>
                `;
            }
        });
    }

    // --- Copy for LLM Button Logic ---
    const copyBtn = document.getElementById('copy-for-llm');
    if (copyBtn) {
        const labelSpan = copyBtn.querySelector('.copy-llm-label');
        copyBtn.addEventListener('click', () => {
            const getSectionMarkdown = (selector) => {
                const element = document.querySelector(selector);
                if (!element) return '';
                const elementClone = element.cloneNode(true);
                const titleElement = elementClone.querySelector('h1');
                if (titleElement) titleElement.remove();
                return convertNodeToMarkdown(elementClone).trim();
            };

            const intro = document.querySelector('.intro');
            const name = intro ? intro.querySelector('h1').textContent.trim() : 'Julien DELAUNAY';
            const title = intro ? intro.querySelector('h2').textContent.trim() : '';
            const affiliation = intro ? intro.querySelector('h3').textContent.trim() : '';

            const sections = [
                { title: 'About Me', content: getSectionMarkdown('#about') },
                { title: 'Latest News', content: getSectionMarkdown('#news') },
                { title: 'Talks & Hackathons', content: getSectionMarkdown('#talks') },
                { title: 'Projects', content: getSectionMarkdown('#projects') },
                { title: 'Publications', content: getSectionMarkdown('#publications') },
                { title: 'Research Notes', content: getSectionMarkdown('#notes') },
                { title: 'Work Experience', content: getSectionMarkdown('#workexperience') },
                { title: 'Teaching', content: getSectionMarkdown('#teaching') },
                { title: 'Contact Information', content: getSectionMarkdown('.adresse') },
                { title: 'Education', content: getSectionMarkdown('.education') },
                { title: 'Technical Skills', content: getSectionMarkdown('.competences') },
                { title: 'Languages', content: getSectionMarkdown('.languages') },
            ];

            let markdown = `# ${name}\n## ${title}\n### ${affiliation}\n\n`;
            sections.forEach(sec => {
                if (sec.content) {
                    markdown += `## ${sec.title}\n\n${sec.content}\n\n`;
                }
            });

            const finalMarkdown = markdown.replace(/(\s*\n){3,}/g, '\n\n').trim();

            navigator.clipboard.writeText(finalMarkdown).then(() => {
                if (typeof window.trackEvent === 'function') {
                    window.trackEvent('copy_llm', document.documentElement.lang || 'en');
                }
                if (labelSpan) labelSpan.textContent = 'Copied!';
                setTimeout(() => {
                    if (labelSpan) {
                        const defaultLabel = (window.I18N && window.I18N.t('footer.copy_llm')) || 'Copy for LLM';
                        labelSpan.textContent = defaultLabel;
                    }
                }, 2000);
            }).catch(err => {
                console.error('Failed to copy markdown to clipboard: ', err);
                if (labelSpan) labelSpan.textContent = 'Copy failed';
                setTimeout(() => {
                    if (labelSpan) labelSpan.textContent = 'Copy for LLM';
                }, 2000);
            });
        });
    }
});

/**
 * Recursively converts an HTML node and its children to a Markdown string.
 */
function convertNodeToMarkdown(node) {
    if (node.nodeType === Node.TEXT_NODE) {
        return node.textContent.replace(/\s+/g, ' ');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
        return '';
    }

    const tagName = node.tagName.toLowerCase();
    let content = '';
    node.childNodes.forEach(child => {
        content += convertNodeToMarkdown(child);
    });

    switch (tagName) {
        case 'h1': return `# ${content.trim()}\n\n`;
        case 'h2': return `## ${content.trim()}\n\n`;
        case 'h3': return `### ${content.trim()}\n\n`;
        case 'p': return `\n${content.trim()}\n`;
        case 'div':
        case 'article':
            const trimmedContent = content.trim();
            return trimmedContent ? `\n${trimmedContent}\n` : '';
        case 'li':
            return `* ${content.trim()}\n`;
        case 'ul':
        case 'ol':
            return `${content.trim()}\n\n`;
        case 'strong':
        case 'b':
            return ` **${content.trim()}** `;
        case 'em':
        case 'i':
            return ` *${content.trim()}* `;
        case 'a':
            const href = node.getAttribute('href') || '';
            try {
                const absoluteHref = new URL(href, document.baseURI).href;
                return `[${content.trim()}](${absoluteHref})`;
            } catch (e) {
                return `[${content.trim()}](${href})`;
            }
        case 'br':
            return '\n';
        case 'img':
        case 'button':
            return '';
        default:
            return content;
    }
}
