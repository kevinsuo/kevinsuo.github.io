(() => {
  const dialog = document.getElementById('photoDialog');
  const gallery = document.getElementById('travelAlbums');
  if (!dialog || !gallery) return;

  const albums = Array.from(gallery.querySelectorAll('.travel-album')).map(element => ({
    element,
    title: element.querySelector('h2').textContent,
    year: element.dataset.year,
    photos: Array.from(element.querySelectorAll('.travel-photo')).map(link => ({
      link,
      src: link.href,
      caption: link.dataset.caption,
    })),
  }));
  const filters = Array.from(document.querySelectorAll('.travel-filter'));
  const image = document.getElementById('photoImage');
  const title = document.getElementById('photoDialogTitle');
  const counter = document.getElementById('photoCounter');
  const caption = document.getElementById('photoCaption');
  const original = document.getElementById('photoOriginal');
  let activeAlbum = null;
  let photoIndex = 0;
  let opener = null;

  function showPhoto(index) {
    photoIndex = (index + activeAlbum.photos.length) % activeAlbum.photos.length;
    const photo = activeAlbum.photos[photoIndex];
    image.src = photo.src;
    image.alt = `${photo.caption} · ${activeAlbum.title}, ${activeAlbum.year}`;
    title.textContent = `${activeAlbum.title} · ${activeAlbum.year}`;
    counter.textContent = `${photoIndex + 1} of ${activeAlbum.photos.length}`;
    caption.textContent = photo.caption;
    original.href = photo.src;
  }

  for (const album of albums) {
    album.photos.forEach((photo, index) => {
      photo.link.addEventListener('click', event => {
        // Preserve opening the original image in another tab with modifier keys.
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        activeAlbum = album;
        opener = photo.link;
        showPhoto(index);
        dialog.showModal();
        document.body.classList.add('gallery-open');
        document.getElementById('photoClose').focus();
      });
    });
  }

  filters.forEach(button => {
    button.addEventListener('click', () => {
      const year = button.dataset.year;
      let visibleAlbums = 0;
      let visiblePhotos = 0;
      for (const album of albums) {
        const visible = year === 'all' || album.year === year;
        album.element.hidden = !visible;
        if (visible) {
          visibleAlbums += 1;
          visiblePhotos += album.photos.length;
        }
      }
      filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
      document.getElementById('travelResultCount').textContent =
        `${visibleAlbums} ${visibleAlbums === 1 ? 'journey' : 'journeys'} · ${visiblePhotos} photographs`;
    });
  });
  document.querySelector('.travel-filters').hidden = false;

  document.getElementById('photoPrevious').addEventListener('click', () => showPhoto(photoIndex - 1));
  document.getElementById('photoNext').addEventListener('click', () => showPhoto(photoIndex + 1));
  document.getElementById('photoClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(photoIndex + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('gallery-open');
    opener?.focus({ preventScroll: true });
  });
})();
