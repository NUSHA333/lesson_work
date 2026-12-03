const output = document.getElementById('output');
const statusElement = document.getElementById('status');
const result = document.getElementById('result');
const cards = document.getElementById('cards');
// inputs
const idInput = document.getElementById('userId');
const usernameInput = document.getElementById('username');
const descriptionInput = document.getElementById('description');

// buttons
const btnGetAll = document.getElementById('btn-get-all');
const btnGetDetail = document.getElementById('btn-get-one');
const btnPost = document.getElementById('btn-post');
const btnPut = document.getElementById('btn-put');
const btnPatch = document.getElementById('btn-patch');
const btnDelete = document.getElementById('btn-delete');

const BASE_API = 'http://localhost:3000/users'

const trimmed = (element) => {
  return element.value.trim();
}

const showResult = (status, data, ok) => {
  output.style.display = 'block';
  statusElement.textContent = `Статус: ${status ? status : 'Error'}`;

  statusElement.className = `status ${ok ? 'ok' : 'err'}`;
  result.textContent = JSON.stringify(data, null, 2);
};

const requester = async (method, id, payload) => {
  try {
    const settingsFetch = {
      method,
      headers: { 'Content-type': 'application/json' },
    };
    if (payload) settingsFetch.body = JSON.stringify(payload);
    const response = await fetch(`${BASE_API}${id ? `/${id}` : ''}`, settingsFetch);
    const data = await response.json();
    showResult(response.status, data, response.ok);
    return { ok: response.ok, data };
  } catch (error) {
    showResult(500, error.message, false);
    return { ok: false, data: null };
  }
};
const renderCards = (users) => {
  cards.innerHTML = ''; // очищаем, чтобы карточки не дублировались

  users.forEach((user) => {
    const card = document.createElement('div');
    card.className = 'card';

    const idEl = document.createElement('div');
    idEl.className = 'card-id';
    idEl.textContent = `ID: ${user.id}`;

    const nameEl = document.createElement('div');
    nameEl.className = 'card-name';
    nameEl.textContent = user.username;

    const descEl = document.createElement('div');
    descEl.className = 'card-desc';
    descEl.textContent = user.description;

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Удалить';
    delBtn.onclick = async (event) => {
      event.stopPropagation(); // не срабатывает клик по карточке -> поля не заполняются
      const { ok } = await requester('DELETE', user.id);
      if (ok) getAll();
    };

    card.onclick = () => {
      idInput.value = user.id;
      usernameInput.value = user.username;
      descriptionInput.value = user.description;
    };

    card.append(idEl, nameEl, descEl, delBtn);
    cards.append(card);
  });
};

const getAll = async () => {
  const { ok, data } = await requester('GET');
  if (ok && Array.isArray(data)) renderCards(data);
  else cards.innerHTML = '';
};

const getOne = () => {
  if (!trimmed(idInput)) return alert('Укажите id');
  requester('GET', trimmed(idInput));
};

const create = () => {
  if (!trimmed(usernameInput) || !trimmed(descriptionInput)) {
    return alert('Укажите username и description');
  }
  requester('POST', '', {
    username: trimmed(usernameInput),
    description: trimmed(descriptionInput),
  });
};

const put = () => {
  if (!trimmed(idInput) || !trimmed(usernameInput)) {
    return alert('Укажите id и username');
  }
  requester('PUT', trimmed(idInput), {
    username: trimmed(usernameInput),
    description: trimmed(descriptionInput),
  });
};

const patch = () => {
  if (!trimmed(idInput)) return alert('Укажите id');
  if (!trimmed(usernameInput) && !trimmed(descriptionInput)) {
    return alert('Укажите username или description');
  }
  const payload = {};
  if (trimmed(usernameInput)) payload.username = trimmed(usernameInput);
  if (trimmed(descriptionInput)) payload.description = trimmed(descriptionInput);
  requester('PATCH', trimmed(idInput), payload);
};

const deleteUser = () => {
  if (!trimmed(idInput)) return alert('Укажите id');
  requester('DELETE', trimmed(idInput));
};

btnGetAll.onclick = getAll;
btnGetDetail.onclick = getOne;
btnPost.onclick = create;
btnPut.onclick = put;
btnPatch.onclick = patch;
btnDelete.onclick = deleteUser;