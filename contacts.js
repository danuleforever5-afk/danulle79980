const KEY = 'siteMessages';
const PETS = { cat: '🐱 Кіт', dog: '🐶 Собака', other: '🐾 Інше' };
let data = [];
try { data = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}

const list = document.querySelector('#msgs');
const statusBox = document.querySelector('#status');

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
}

function render() {
  list.innerHTML = '';
  if (!data.length) {
    list.innerHTML = '<p>Поки що повідомлень немає. Станьте першим!</p>';
    return;
  }
  data.slice().reverse().forEach(function (m) {
    let card = document.createElement('div');
    card.className = 'msg';
    card.dataset.type = m.type;

    let head = document.createElement('div');
    head.className = 'msg-head';
    let author = document.createElement('b');
    author.textContent = m.name;
    let type = document.createElement('span');
    type.className = 'msg-type';
    type.textContent = m.type;
    head.append(author, type);
    if (PETS[m.pet]) {
      let pet = document.createElement('span');
      pet.className = 'msg-pet';
      pet.textContent = PETS[m.pet];
      head.append(pet);
    }
    let date = document.createElement('small');
    date.textContent = m.date;
    head.append(date);

    let text = document.createElement('p');
    text.textContent = m.text;
    card.append(head, text);
    list.appendChild(card);
  });
}

document.querySelector('form').onsubmit = function (event) {
  event.preventDefault();
  let form = event.target;
  let label = document.querySelector('label[for=agree]');

  if (!form['agree'].checked) {
    label.style.color = 'red';
    label.style.fontWeight = 'bold';
    statusBox.className = 'err';
    statusBox.textContent = 'Потрібна згода на обробку персональних даних.';
    return;
  }
  label.style.color = '';
  label.style.fontWeight = '';

  let msg = {
    name: form['name'].value.trim(),
    type: form['type'].value,
    pet: form['pet'].value,
    text: form['message'].value.trim(),
    date: new Date().toLocaleString('uk-UA')
  };

  let button = form.querySelector('button');
  button.disabled = true;
  statusBox.className = '';
  statusBox.textContent = 'Надсилаю…';

  fetch(form.action, {
    method: 'POST',
    body: new FormData(form),
    headers: { Accept: 'application/json' }
  })
    .then(function (response) {
      if (!response.ok) throw new Error('send failed');
      data.push(msg);
      save();
      render();
      form.reset();
      statusBox.className = 'ok';
      statusBox.textContent = 'Дякуємо! Повідомлення надіслано 🐾';
    })
    .catch(function () {
      statusBox.className = 'err';
      statusBox.textContent = 'Не вдалося надіслати. Перевірте інтернет і форму Formspree.';
    })
    .then(function () { button.disabled = false; });
};

document.querySelector('#clr').onclick = function () {
  data = [];
  save();
  render();
};

render();