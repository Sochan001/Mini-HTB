// Keep the user's place in each quiz while they open and close lessons.
for (const quiz of document.querySelectorAll('.quiz-body')) {
  const forms = [...quiz.querySelectorAll('form')];
  quiz.hidden = false;

  forms.forEach((form, index) => {
    const choices = form.querySelector('fieldset');
    const submit = form.querySelector('[type="submit"]');
    const next = form.querySelector('.next');
    const feedback = form.querySelector('.feedback');

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (submit.disabled || submit.hidden) return;
      const data = new FormData(form);
      choices.disabled = true;
      submit.disabled = true;
      try {
        const response = await fetch(form.action, { method: 'POST', body: data });
        if (!response.ok || response.redirected) throw new Error();
        // Only Flask renders feedback, with the solution tucked away after a miss.
        feedback.innerHTML = await response.text();
        submit.hidden = true;
        if (next) next.hidden = false;
        (feedback.querySelector('summary') || next || feedback).focus();
      } catch {
        feedback.textContent = 'Could not check this answer. Try again or refresh to sign in.';
        choices.disabled = false;
      } finally {
        submit.disabled = false;
      }
    });

    next?.addEventListener('click', () => {
      form.hidden = true;
      const upcoming = forms[index + 1];
      upcoming.hidden = false;
      upcoming.querySelector('legend').focus();
    });
  });
}

function openCourseSection() {
  const section = document.getElementById(location.hash.slice(1));
  if (!section?.closest('.course-reading')) return;
  for (let item = section; item; item = item.parentElement) {
    if (item.tagName === 'DETAILS') item.open = true;
  }
  section.scrollIntoView();
}

window.addEventListener('hashchange', openCourseSection);
document.querySelector('.course-links')?.addEventListener('click', event => {
  if (event.target.hash === location.hash) openCourseSection();
});
openCourseSection();
