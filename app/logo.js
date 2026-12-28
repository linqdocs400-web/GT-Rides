/* Two pins, one point. */
(() => {
  const P = 'M50 82C40 64 31 53 31 38A19 19 0 0 1 69 38C69 53 60 64 50 82Z',
    H = 'M50 30.5a7.5 7.5 0 1 0 0 15a7.5 7.5 0 1 0 0-15Z';
  let n = 0;
  window.LOGO = (a = '#1c5cf0', b = '#6fd0f2', o = '#1546bd') => {
    const i = 'lg' + n++;
    return `<svg class="lgo" viewBox="4 10 92 80" aria-hidden="true"><defs><clipPath id="${i}"><path transform="rotate(-24 50 82)" d="${P}"/></clipPath></defs><g class="l1"><path transform="rotate(-24 50 82)" d="${P}${H}" fill="${a}" fill-rule="evenodd"/></g><g class="l2"><path transform="rotate(24 50 82)" d="${P}${H}" fill="${b}" fill-rule="evenodd"/></g><g class="l3" clip-path="url(#${i})"><path transform="rotate(24 50 82)" d="${P}" fill="${o}"/></g></svg>`;
  };
})();
