document.addEventListener('DOMContentLoaded', function() {

    // ==========================================
    // MOBILE NAVIGATION
    // ==========================================

    const menuButton = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.nav');

    function closeNavigation() {
        if (!menuButton || !nav) return;

        nav.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Open navigation');
    }

    if (menuButton && nav) {

        menuButton.addEventListener('click', function() {

            const isOpen = nav.classList.toggle('open');

            menuButton.setAttribute('aria-expanded', String(isOpen));
            menuButton.setAttribute(
                'aria-label',
                isOpen ? 'Close navigation' : 'Open navigation'
            );

        });

        nav.querySelectorAll('a').forEach(function(link) {
            link.addEventListener('click', closeNavigation);
        });

        document.addEventListener('click', function(event) {

            if (
                nav.classList.contains('open') &&
                !nav.contains(event.target) &&
                !menuButton.contains(event.target)
            ) {
                closeNavigation();
            }

        });

        document.addEventListener('keydown', function(event) {

            if (event.key === 'Escape' && nav.classList.contains('open')) {
                closeNavigation();
                menuButton.focus();
            }

        });

    }


    // ==========================================
    // SCROLL REVEAL ANIMATION
    // ==========================================

    const revealElements = document.querySelectorAll('.reveal');

    const prefersReducedMotion =
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (
        prefersReducedMotion ||
        !('IntersectionObserver' in window)
    ) {

        revealElements.forEach(function(element) {
            element.classList.add('visible');
        });

    } else {

        const observer = new IntersectionObserver(
            function(entries, currentObserver) {

                entries.forEach(function(entry) {

                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        currentObserver.unobserve(entry.target);
                    }

                });

            }, {
                threshold: 0.12,
                rootMargin: '0px 0px -30px 0px'
            }
        );

        revealElements.forEach(function(element) {
            observer.observe(element);
        });

    }


    // ==========================================
    // CURRENT YEAR
    // ==========================================

    const yearElement = document.getElementById('year');

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }


    // ==========================================
    // CONTACT FORM
    // ==========================================

    const contactForm = document.getElementById('contact-form');

    if (contactForm) {

        const nameElement = document.getElementById('visitor-name');
        const emailElement = document.getElementById('visitor-email');
        const subjectElement = document.getElementById('message-subject');
        const messageElement = document.getElementById('visitor-message');

        const formFields = [
            nameElement,
            emailElement,
            subjectElement,
            messageElement
        ];

        // Validate fields containing only spaces
        formFields.forEach(function(field) {

            if (!field) return;

            field.addEventListener('input', function() {
                field.setCustomValidity('');
            });

        });

        contactForm.addEventListener('submit', function(event) {

            event.preventDefault();

            if (!contactForm.checkValidity()) {
                contactForm.reportValidity();
                return;
            }

            if (formFields.some(function(field) {
                    return !field || !field.value.trim();
                })) {

                const emptyField = formFields.find(function(field) {
                    return field && !field.value.trim();
                });

                if (emptyField) {
                    emptyField.setCustomValidity('Please enter a valid value.');
                    emptyField.reportValidity();
                    emptyField.setCustomValidity('');
                }

                return;
            }

            const name = nameElement.value.trim();
            const email = emailElement.value.trim();
            const subject = subjectElement.value.trim();
            const message = messageElement.value.trim();

            const emailBody =
                'Name: ' + name + '\n' +
                'Email: ' + email + '\n\n' +
                'Message:\n' + message;

            const mailLink =
                'mailto:aadhithan0520@gmail.com' +
                '?subject=' + encodeURIComponent(subject) +
                '&body=' + encodeURIComponent(emailBody);

            window.location.href = mailLink;

        });

    }

});