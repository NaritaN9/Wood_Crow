document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'wood_crow_orders';

  const menuToggle = document.getElementById('menuToggle');
  const categoriesNav = document.getElementById('categoriesNav');
  const rateBadge = document.getElementById('usdRateBadge');

  const openOrderBtn = document.getElementById('openOrderBtn');
  const orderModal = document.getElementById('orderModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const orderForm = document.getElementById('orderForm');
  const furnitureInput = document.getElementById('furnitureCategory');
  const formMessage = document.getElementById('formMessage');
  const savedOrdersList = document.getElementById('savedOrdersList');

  const toggleNewsBtn = document.getElementById('toggleNewsBtn');
  const extraNews = document.querySelectorAll('.news-extra');

  async function fetchNbuRate() {
    try {
      const res = await fetch(
        'https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?valcode=USD&json'
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data[0] && data[0].rate) {
        rateBadge.textContent = `USD: ${data[0].rate.toFixed(2)} грн`;
      }
    } catch {
      rateBadge.textContent = '';
    }
  }

  menuToggle.addEventListener('click', () => {
    const isOpen = categoriesNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  function openModal(prefillCategory = '') {
    if (prefillCategory) {
      furnitureInput.value = prefillCategory;
    }
    formMessage.textContent = '';
    renderOrders();
    orderModal.hidden = false;
  }

  function closeModal() {
    orderModal.hidden = true;
  }

  openOrderBtn.addEventListener('click', () => openModal());
  closeModalBtn.addEventListener('click', closeModal);

  orderModal.addEventListener('click', (event) => {
    if (event.target === orderModal) {
      closeModal();
    }
  });

  document.querySelectorAll('.cat-card').forEach((card) => {
    card.addEventListener('click', () => {
      openModal(card.dataset.category);
    });
  });

  document.querySelectorAll('[data-nav-cat]').forEach((link) => {
    link.addEventListener('click', () => {
      furnitureInput.value = link.dataset.navCat;
      categoriesNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  let newsExpanded = false;
  toggleNewsBtn.addEventListener('click', () => {
    newsExpanded = !newsExpanded;
    extraNews.forEach((item) => {
      item.hidden = !newsExpanded;
    });
    toggleNewsBtn.textContent = newsExpanded ? 'Згорнути новини' : 'Переглянути більше';
  });

  function getOrders() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveOrders(orders) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage errors in restricted contexts
    }
  }

  function renderOrders() {
    const orders = getOrders();
    if (!orders.length) {
      savedOrdersList.innerHTML = '<li>Заявок поки немає.</li>';
      return;
    }

    savedOrdersList.innerHTML = orders
      .slice(0, 4)
      .map((o) => `<li><strong>${o.name}</strong> - ${o.category || 'Меблі'} (${o.date})</li>`)
      .join('');
  }

  orderForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.getElementById('clientName').value.trim();
    const phone = document.getElementById('clientPhone').value.trim();
    const category = furnitureInput.value.trim();

    if (name.length < 2 || phone.length < 9) {
      formMessage.textContent = 'Перевірте ім’я та номер телефону.';
      return;
    }

    const orders = getOrders();
    orders.unshift({
      name,
      phone,
      category,
      date: new Date().toLocaleDateString('uk-UA')
    });
    saveOrders(orders);

    formMessage.textContent = 'Заявку збережено! Ми зв’яжемося з вами найближчим часом.';
    orderForm.reset();
    renderOrders();
  });

  fetchNbuRate();
});
