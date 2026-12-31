// js/vaults/about.js
window.AboutVault = {
    render(container) {
        container.innerHTML = `
            <div style="max-width:420px; margin:0 auto; padding-bottom:40px;">

                <!-- App Icon + Name -->
                <div style="text-align:center; margin-bottom:28px;">
                    <div style="width:80px; height:80px; border-radius:22px; margin:0 auto 14px; box-shadow:0 8px 32px rgba(181,128,255,0.35); overflow:hidden;">
                        <img src="Assets/icon.png" style="width:100%; height:100%; object-fit:cover;" alt="DailyVault Logo">
                    </div>
                    <h2 style="font-size:22px; font-weight:700; margin-bottom:6px;">DailyVault</h2>
                </div>

                <!-- App Description -->
                <div class="glass-card" style="padding:18px 20px; margin-bottom:14px;">
                    <p style="font-size:14px; color:var(--text-secondary); line-height:1.75; margin:0;">
                        Your personal all-in-one vault for everything that matters — notes, tasks, shopping wishlists, secure passwords, and more. Fast capture. Fast access. Zero friction. All data stays on your device.
                    </p>
                </div>

                <!-- Developer Card -->
                <div class="glass-card" style="padding:20px; margin-bottom:14px; display:flex; gap:16px; align-items:flex-start;">
                    <div style="width:52px; height:52px; border-radius:50%; background:linear-gradient(135deg,#b580ff,#32ade6); display:flex; align-items:center; justify-content:center; font-size:20px; font-weight:700; flex-shrink:0;">C</div>
                    <div>
                        <div style="font-size:16px; font-weight:700; margin-bottom:3px;">Chaitra Naik</div>
                        <div style="font-size:12px; color:var(--accent-purple); font-weight:600; margin-bottom:8px;">Full Stack Developer</div>
                        <div style="font-size:13px; color:var(--text-secondary); line-height:1.6;">Specializing in modern web apps and mobile-first experiences. Passionate about building clean, premium digital tools.</div>
                    </div>
                </div>

                <!-- Social Links -->
                <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:28px;">
                    <a href="#" class="about-link-row" onclick="AboutVault.openFeedbackModal(event)">
                        <span style="display:flex; align-items:center; justify-content:center; width:24px;"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg></span>
                        <span style="font-size:14px; font-weight:500;">Feedback</span>
                        <span style="margin-left:auto; color:var(--text-tertiary);">›</span>
                    </a>
                    <a href="https://www.linkedin.com/in/chaitra-n0721/" target="_blank" class="about-link-row">
                        <span style="display:flex; align-items:center; justify-content:center; width:24px;"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg></span>
                        <span style="font-size:14px; font-weight:500;">LinkedIn</span>
                        <span style="margin-left:auto; color:var(--text-tertiary);">›</span>
                    </a>
                </div>

                <!-- Footer -->
                <div style="text-align:center; color:var(--text-tertiary); font-size:12px;">
                    Made with <svg width="12" height="12" viewBox="0 0 24 24" fill="var(--accent-purple)" stroke="var(--accent-purple)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle; margin:0 2px;"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg> by Chaitra Naik<br>
                    <span style="opacity:0.5; margin-top:4px; display:block;">All data is stored locally on your device.</span>
                </div>
            </div>

            <style>
                .about-link-row {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 13px 16px;
                    background: var(--bg-card);
                    border: var(--glass-border);
                    border-radius: 12px;
                    color: var(--text-primary);
                    text-decoration: none;
                    font-family: var(--font-family);
                    transition: background 140ms;
                }
                .about-link-row:hover { filter: brightness(1.05); }
            </style>
        `;
    },

    openFeedbackModal(e) {
        if (e) e.preventDefault();
        const html = `
            <div class="modal-header" style="display:flex; flex-direction:column; align-items:center; text-align:center; border:none; padding-bottom:0; margin-bottom:20px;">
                <div style="color:var(--accent-purple); margin-bottom:8px;">${DVUI.icon('chat',28)}</div>
                <h3 style="font-size:20px; margin-bottom:4px; margin-top:0;">Send Feedback</h3>
                <p style="color:var(--text-secondary); font-size:14px; font-weight:400; margin:0;">We'd love to hear what you think about DailyVault!</p>
                <button class="modal-close" onclick="UI.closeModal()" style="position:absolute; top:16px; right:16px;">✕</button>
            </div>
            <form id="feedback-form" onsubmit="AboutVault.submitFeedback(event)">
                <div style="margin-bottom:20px;">
                    <label style="display:block; text-align:left; font-size:12px; font-weight:700; color:var(--text-secondary); margin-bottom:8px;">Your Rating</label>
                    <div id="star-rating" style="display:flex; gap:8px; font-size:32px; cursor:pointer; color:var(--text-tertiary);">
                        ${[1,2,3,4,5].map(n=>'<button type="button" class="dv-rating-star" data-val="'+n+'" aria-label="'+n+' star rating">★</button>').join('')}
                    </div>
                    <input type="hidden" name="rating" id="feedback-rating" value="5">
                </div>
                <div class="dv-feedback-field"><label for="feedback-email">Email (optional)</label><input type="email" name="email" id="feedback-email" autocomplete="email" placeholder="you@example.com" class="glass-input"></div>
                <div class="dv-feedback-field"><label for="feedback-message">Message *</label><textarea name="message" id="feedback-message" required maxlength="3000" class="glass-input" placeholder="Tell us what you think…" rows="4"></textarea></div>
                <button type="submit" class="btn-primary" style="width:100%; margin-top:20px; background:linear-gradient(135deg, #32ade6, #b580ff); font-size:16px; font-weight:700;">Send Feedback</button>
            </form>
        `;
        window.UI.showModal(html);
        
        {
            let stars = document.querySelectorAll('#star-rating button');
            let input = document.getElementById('feedback-rating');
            function updateStars(val) {
                stars.forEach(s => {
                    if (parseInt(s.getAttribute('data-val')) <= val) {
                        s.style.color = '#e7ad13';
                        s.setAttribute('aria-pressed',String(Number(s.dataset.val)===val));
                    } else {
                        s.style.color = 'var(--text-tertiary)';
                        s.setAttribute('aria-pressed','false');
                    }
                });
            }
            updateStars(5);
            stars.forEach(star => {
                star.addEventListener('click', function() {
                    let val = parseInt(this.getAttribute('data-val'));
                    input.value = val;
                    updateStars(val);
                });
            });
        }
    },

    async submitFeedback(e) {
        e.preventDefault();
        const form = e.target;
        const btn = form.querySelector('button[type="submit"]');
        btn.innerHTML = 'Sending...';
        btn.disabled = true;

        const data = new FormData(form);
        try {
            const res = await fetch("https://formspree.io/f/mlgygaag", {
                method: "POST",
                body: data,
                headers: {
                    'Accept': 'application/json'
                }
            });
            if (res.ok) {
                window.UI.closeModal();
                window.UI.showToast("Feedback sent! Thank you!");
            } else {
                UI.showToast("Feedback could not be submitted. Please try again.");
                btn.innerHTML = 'Send Feedback';
                btn.disabled = false;
            }
        } catch (error) {
            UI.showToast("Feedback could not be submitted. Please try again.");
            btn.innerHTML = 'Send Feedback';
            btn.disabled = false;
        }
    }
};
