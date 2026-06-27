/* ===================================================
   VetCita — Módulo de Aplicación (app.js)
   Lógica de UI, eventos, renderizado y validaciones.
   Funciones modulares y reutilizables.
   =================================================== */
(function () {
  'use strict';

  /* ===== Estado Global ===== */
  var currentUser = null;
  var currentView = 'dashboard';
  var calendarView = 'month';
  var calendarDate = new Date();
  var currentPetId = null;
  var currentAppointmentId = null;

  /* ===== Inicialización ===== */
  function init() {
    var session = VetData.getSession();
    if (session) {
      currentUser = VetData.findUserById(session.userId);
    }
    if (currentUser) {
      showMainApp();
      navigateTo(getDefaultView());
    } else {
      showAuth();
      navigateTo('login');
    }
    bindEvents();
  }

  /* ===== Navegación ===== */
  function getDefaultView() {
    if (!currentUser) return 'login';
    if (currentUser.role === 'admin') return 'dashboard';
    if (currentUser.role === 'veterinario') return 'dashboard';
    return 'dashboard';
  }

  function getNavItems() {
    var items = [];
    if (!currentUser) return items;
    if (currentUser.role === 'admin') {
      items.push({ view: 'dashboard', label: 'Dashboard', icon: '◈' });
      items.push({ view: 'appointments', label: 'Citas', icon: '☰' });
      items.push({ view: 'pets', label: 'Mascotas', icon: '♡' });
      items.push({ view: 'calendar', label: 'Calendario', icon: '◑' });
      items.push({ view: 'services', label: 'Servicios', icon: '⚙' });
      items.push({ view: 'users', label: 'Usuarios', icon: '♛' });
      items.push({ view: 'waitlist', label: 'Lista de Espera', icon: '◉' });
      items.push({ view: 'reports', label: 'Reportes', icon: '▤' });
      items.push({ view: 'profile', label: 'Mi Perfil', icon: '◌' });
    } else if (currentUser.role === 'veterinario') {
      items.push({ view: 'dashboard', label: 'Dashboard', icon: '◈' });
      items.push({ view: 'appointments', label: 'Citas', icon: '☰' });
      items.push({ view: 'calendar', label: 'Calendario', icon: '◑' });
      items.push({ view: 'pets', label: 'Mascotas', icon: '♡' });
      items.push({ view: 'waitlist', label: 'Lista de Espera', icon: '◉' });
      items.push({ view: 'profile', label: 'Mi Perfil', icon: '◌' });
    } else {
      items.push({ view: 'dashboard', label: 'Dashboard', icon: '◈' });
      items.push({ view: 'appointments', label: 'Mis Citas', icon: '☰' });
      items.push({ view: 'pets', label: 'Mis Mascotas', icon: '♡' });
      items.push({ view: 'profile', label: 'Mi Perfil', icon: '◌' });
    }
    return items;
  }

  function navigateTo(view) {
    currentView = view;
    renderSidebar();
    hideAllSections();
    var section = document.getElementById('view-' + view);
    if (section) {
      section.hidden = false;
      var title = document.getElementById('mobileTitle');
      var navItem = getNavItems().find(function (n) { return n.view === view; });
      if (title && navItem) title.textContent = navItem.label;
      renderView(view);
    }
  }

  function hideAllSections() {
    var sections = document.querySelectorAll('.view-section');
    sections.forEach(function (s) { s.hidden = true; });
    var modals = document.querySelectorAll('.modal-overlay');
    modals.forEach(function (m) { m.hidden = true; });
  }

  function showAuth() {
    document.getElementById('view-login').hidden = false;
    document.getElementById('view-register').hidden = true;
    document.getElementById('view-recovery').hidden = true;
    document.getElementById('view-main').hidden = true;
  }

  function showMainApp() {
    document.getElementById('view-login').hidden = true;
    document.getElementById('view-register').hidden = true;
    document.getElementById('view-recovery').hidden = true;
    document.getElementById('view-main').hidden = false;
    renderSidebar();
    updateSidebarUser();
  }

  /* ===== Sidebar ===== */
  function renderSidebar() {
    var nav = document.getElementById('sidebarNav');
    nav.innerHTML = '';
    var items = getNavItems();
    items.forEach(function (item) {
      var btn = document.createElement('button');
      btn.className = 'sidebar__nav-item' + (currentView === item.view ? ' sidebar__nav-item--active' : '');
      btn.innerHTML = '<span>' + item.icon + '</span> ' + item.label;
      btn.setAttribute('data-nav', item.view);
      btn.addEventListener('click', function () {
        navigateTo(item.view);
        closeSidebarMobile();
      });
      nav.appendChild(btn);
    });
  }

  function updateSidebarUser() {
    if (!currentUser) return;
    document.getElementById('userName').textContent = currentUser.name;
    document.getElementById('userRole').textContent = VetData.getRoleLabel(currentUser.role);
    document.getElementById('userAvatar').textContent = currentUser.name.charAt(0).toUpperCase();
  }

  function closeSidebarMobile() {
    document.getElementById('sidebar').classList.remove('sidebar--open');
    document.getElementById('sidebarToggle').setAttribute('aria-expanded', 'false');
  }

  /* ===== Vistas — Render ===== */
  function renderView(view) {
    switch (view) {
      case 'dashboard': renderDashboard(); break;
      case 'pets': renderPetsList(); break;
      case 'pet-form': renderPetForm(); break;
      case 'pet-detail': renderPetDetail(); break;
      case 'vaccine-form': renderVaccineForm(); break;
      case 'appointments': renderAppointments(); break;
      case 'appointment-form': renderAppointmentForm(); break;
      case 'appointment-notes': renderNotesForm(); break;
      case 'calendar': renderCalendar(); break;
      case 'services': renderServices(); break;
      case 'users': renderUsers(); break;
      case 'reports': renderReports(); break;
      case 'profile': renderProfile(); break;
      case 'waitlist': renderWaitlist(); break;
    }
  }

  var SPECIES_EMOJI = {
    'Perro': '🐶', 'Gato': '🐱', 'Conejo': '🐰', 'Hámster': '🐹',
    'Cobayo': '🐹', 'Hurón': '🦦', 'Chinchilla': '🐭', 'Loro': '🦜',
    'Ave': '🐦', 'Roedor': '🐭', 'Reptil': '🦎', 'Otro': '🐾'
  };
  function speciesLabel(species) {
    var emoji = SPECIES_EMOJI[species] || '';
    return emoji ? emoji + ' ' + species : species;
  }

  /* ===== DASHBOARD (RF-18) — Versión interactiva ===== */
  function renderDashboard() {
    var section = document.getElementById('view-dashboard');
    var existingExtra = section.querySelector('.dashboard-extra');
    if (existingExtra) existingExtra.parentNode.removeChild(existingExtra);

    var grid = document.getElementById('dashboardGrid');
    grid.innerHTML = '';
    var stats = VetData.getDashboardStats();

    var cards = [];
    if (currentUser && currentUser.role === 'cliente') {
      var myPets = VetData.getPetsByOwner(currentUser.id);
      var myApts = VetData.getAppointmentsByOwner(currentUser.id);
      cards = [
        { label: 'Mis Mascotas', value: myPets.length, icon: '♡' },
        { label: 'Mis Citas', value: myApts.length, icon: '☰' },
        { label: 'Pendientes', value: myApts.filter(function (a) { return a.status === 'pendiente' || a.status === 'confirmada'; }).length, icon: '◉' },
        { label: 'Completadas', value: myApts.filter(function (a) { return a.status === 'completada'; }).length, icon: '✓' }
      ];
    } else if (currentUser && currentUser.role === 'veterinario') {
      var vetApts = VetData.getAppointmentsByVet(currentUser.id);
      var todayVet = vetApts.filter(function (a) { return a.date === VetData.todayStr(); });
      cards = [
        { label: 'Citas Hoy', value: todayVet.length, icon: '◈' },
        { label: 'Pendientes', value: vetApts.filter(function (a) { return a.status === 'pendiente'; }).length, icon: '◉' },
        { label: 'Completadas', value: vetApts.filter(function (a) { return a.status === 'completada'; }).length, icon: '✓' },
        { label: 'Pacientes', value: VetData.getAllPets().length, icon: '♡' }
      ];
    } else {
      cards = [
        { label: 'Citas Hoy', value: stats.todayApts, icon: '◈' },
        { label: 'Veterinarios', value: stats.activeVets, icon: '♛' },
        { label: 'Cancelación', value: stats.cancelRate + '%', icon: '◉' },
        { label: 'Total Citas', value: stats.totalApts, icon: '☰' }
      ];
    }

    var navMap = {
      'Mis Mascotas': 'pets', 'Mis Citas': 'appointments', 'Pendientes': 'appointments',
      'Completadas': 'appointments', 'Citas Hoy': 'appointments', 'Veterinarios': 'users',
      'Pacientes': 'pets'
    };
    cards.forEach(function (card) {
      var el = document.createElement('div');
      el.className = 'dashboard-item dashboard-item--clickable';
      el.innerHTML = '<span class="dashboard-item__icon">' + card.icon + '</span><span class="dashboard-item__value">' + card.value + '</span><span class="dashboard-item__label">' + card.label + '</span>';
      var view = navMap[card.label];
      if (view) {
        el.addEventListener('click', function () { navigateTo(view); });
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'button');
        el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigateTo(view); } });
      }
      grid.appendChild(el);
    });

    var extras = document.createElement('div');
    extras.className = 'dashboard-extra';

    var quickActions = document.createElement('div');
    quickActions.className = 'quick-actions';
    var actionsTitle = document.createElement('h3');
    actionsTitle.className = 'subtitle';
    actionsTitle.textContent = 'Acciones rápidas';
    quickActions.appendChild(actionsTitle);
    var actionsGrid = document.createElement('div');
    actionsGrid.className = 'quick-actions__grid';

    var actionList = [];
    if (currentUser.role === 'cliente') {
      actionList = [
        { label: 'Agendar Cita', icon: '📅', action: function () { currentAppointmentId = null; navigateTo('appointment-form'); } },
        { label: 'Mis Mascotas', icon: '🐾', action: function () { navigateTo('pets'); } },
        { label: 'Registrar Mascota', icon: '➕', action: function () { currentPetId = null; navigateTo('pet-form'); } },
        { label: 'Próximas Citas', icon: '📋', action: function () { navigateTo('appointments'); } }
      ];
    } else if (currentUser.role === 'veterinario') {
      actionList = [
        { label: 'Ver Agenda', icon: '📅', action: function () { navigateTo('calendar'); } },
        { label: 'Citas del Día', icon: '📋', action: function () { navigateTo('appointments'); } },
        { label: 'Lista de Espera', icon: '◉', action: function () { navigateTo('waitlist'); } },
        { label: 'Mis Pacientes', icon: '🐾', action: function () { navigateTo('pets'); } }
      ];
    } else {
      actionList = [
        { label: 'Ver Reportes', icon: '📊', action: function () { navigateTo('reports'); } },
        { label: 'Gestionar Servicios', icon: '⚙', action: function () { navigateTo('services'); } },
        { label: 'Usuarios', icon: '👥', action: function () { navigateTo('users'); } },
        { label: 'Lista de Espera', icon: '◉', action: function () { navigateTo('waitlist'); } }
      ];
    }

    actionList.forEach(function (a) {
      var btn = document.createElement('button');
      btn.className = 'quick-action-btn';
      btn.innerHTML = '<span class="quick-action-btn__icon">' + a.icon + '</span><span class="quick-action-btn__label">' + a.label + '</span>';
      btn.addEventListener('click', a.action);
      actionsGrid.appendChild(btn);
    });

    quickActions.appendChild(actionsGrid);
    extras.appendChild(quickActions);

    if (stats.nextApts && stats.nextApts.length > 0) {
      var heading = document.createElement('h3');
      heading.className = 'subtitle';
      heading.textContent = 'Próximas citas';
      heading.style.marginTop = '20px';
      extras.appendChild(heading);

      var list = document.createElement('div');
      list.className = 'card-grid';
      var canAct = currentUser.role === 'veterinario' || currentUser.role === 'admin';
      stats.nextApts.forEach(function (apt) {
        var pet = VetData.getPetById(apt.petId);
        var svc = VetData.getServiceById(apt.serviceId);
        var card = document.createElement('div');
        card.className = 'card';
        var titleEl = document.createElement('span');
        titleEl.className = 'card__title';
        titleEl.textContent = pet ? pet.name : '?';
        var badgeEl = document.createElement('span');
        badgeEl.className = 'badge badge--' + apt.status;
        badgeEl.textContent = VetData.getStatusLabel(apt.status);
        var headerDiv = document.createElement('div');
        headerDiv.className = 'card__header';
        headerDiv.appendChild(titleEl);
        headerDiv.appendChild(badgeEl);
        var textEl = document.createElement('div');
        textEl.className = 'card__text';
        textEl.textContent = (svc ? svc.name : '') + ' — ' + (apt.date ? VetData.formatDate(apt.date) : '') + ' ' + (apt.time || '');
        card.appendChild(headerDiv);
        card.appendChild(textEl);

        if (canAct && (apt.status === 'pendiente' || apt.status === 'confirmada' || apt.status === 'en_consulta')) {
          var actionsDiv = document.createElement('div');
          actionsDiv.className = 'card__actions';

          if (apt.status === 'pendiente') {
            var confirmBtn = document.createElement('button');
            confirmBtn.className = 'btn btn--tiny btn--primary';
            confirmBtn.textContent = 'Confirmar';
            confirmBtn.title = 'Confirmar cita';
            confirmBtn.addEventListener('click', function (e) { e.stopPropagation(); VetData.updateAppointment(apt.id, { status: 'confirmada' }); showToast('Cita confirmada', 'success'); renderDashboard(); });
            actionsDiv.appendChild(confirmBtn);
          } else if (apt.status === 'confirmada') {
            var startBtn = document.createElement('button');
            startBtn.className = 'btn btn--tiny btn--accent';
            startBtn.textContent = 'Iniciar';
            startBtn.title = 'Iniciar consulta';
            startBtn.addEventListener('click', function (e) { e.stopPropagation(); VetData.updateAppointment(apt.id, { status: 'en_consulta' }); showToast('Consulta iniciada', 'success'); renderDashboard(); });
            actionsDiv.appendChild(startBtn);
          } else if (apt.status === 'en_consulta') {
            var completeBtn = document.createElement('button');
            completeBtn.className = 'btn btn--tiny btn--primary';
            completeBtn.textContent = 'Completar';
            completeBtn.title = 'Completar consulta';
            completeBtn.addEventListener('click', function (e) { e.stopPropagation(); VetData.updateAppointment(apt.id, { status: 'completada' }); showToast('Consulta completada', 'success'); renderDashboard(); });
            actionsDiv.appendChild(completeBtn);
          }

          var cancelBtn = document.createElement('button');
          cancelBtn.className = 'btn btn--tiny btn--danger';
          cancelBtn.textContent = 'Cancelar';
          cancelBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            showModal('Cancelar cita', function (body) {
              var p = document.createElement('p');
              p.textContent = '¿Cancelar esta cita? Se notificará al cliente.';
              body.appendChild(p);
              var actions = document.createElement('div');
              actions.className = 'form__actions';
              var yesBtn = document.createElement('button');
              yesBtn.className = 'btn btn--danger';
              yesBtn.textContent = 'Sí, cancelar';
              yesBtn.addEventListener('click', function () {
                closeModal();
                VetData.cancelAppointment(apt.id);
                showToast('Cita cancelada', 'info');
                renderDashboard();
              });
              var noBtn = document.createElement('button');
              noBtn.className = 'btn btn--secondary modal-close-btn';
              noBtn.textContent = 'Volver';
              actions.appendChild(yesBtn);
              actions.appendChild(noBtn);
              body.appendChild(actions);
            });
          });
          actionsDiv.appendChild(cancelBtn);

          card.appendChild(actionsDiv);
        }

        list.appendChild(card);
      });
      extras.appendChild(list);
    }

    if (extras.children.length > 0) {
      grid.parentNode.appendChild(extras);
    }
  }

  /* ===== MASCOTAS — Lista (RF-05) ===== */
  function renderPetsList() {
    var container = document.getElementById('petsList');
    container.innerHTML = '';
    var pets;
    if (currentUser.role === 'cliente') {
      pets = VetData.getPetsByOwner(currentUser.id);
    } else {
      pets = VetData.getAllPets();
    }

    if (pets.length === 0) {
      container.innerHTML = '<div class="card-grid--empty"><div><div class="empty-state__icon">♡</div><div class="empty-state__text">No hay mascotas registradas</div></div></div>';
      return;
    }

    pets.forEach(function (pet) {
      var owner = VetData.findUserById(pet.ownerId);
      var card = document.createElement('div');
      card.className = 'card';
      card.innerHTML =
        '<div class="card__header"><span class="card__title">' + escHtml(pet.name) + '</span><span class="badge" style="background:rgba(13,148,136,0.1);color:var(--primary)">' + speciesLabel(pet.species) + '</span></div>' +
        '<div class="card__subtitle">' + escHtml(pet.breed || 'Sin raza') + (owner && currentUser.role !== 'cliente' ? ' — Dueño: ' + escHtml(owner.name) : '') + '</div>' +
        '<div class="card__meta">' +
          (pet.birthDate ? '<span class="card__text">Nac: ' + VetData.formatDate(pet.birthDate) + '</span>' : '') +
          (pet.weight ? '<span class="card__text">Peso: ' + pet.weight + ' kg</span>' : '') +
        '</div>' +
        '<div class="card__actions">' +
          '<button class="btn btn--small btn--primary" data-pet-view="' + pet.id + '">Ver</button>' +
          '<button class="btn btn--small btn--secondary" data-pet-edit="' + pet.id + '">Editar</button>' +
          '<button class="btn btn--small btn--danger" data-pet-delete="' + pet.id + '">Eliminar</button>' +
        '</div>';
      container.appendChild(card);
    });

    container.querySelectorAll('[data-pet-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentPetId = parseInt(btn.getAttribute('data-pet-view'), 10);
        navigateTo('pet-detail');
      });
    });
    container.querySelectorAll('[data-pet-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentPetId = parseInt(btn.getAttribute('data-pet-edit'), 10);
        navigateTo('pet-form');
      });
    });
    container.querySelectorAll('[data-pet-delete]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = parseInt(btn.getAttribute('data-pet-delete'), 10);
        confirmDeletePet(id);
      });
    });
  }

  function confirmDeletePet(id) {
    var pet = VetData.getPetById(id);
    if (!pet) return;
    var result = VetData.deletePet(id);
    if (result.error) {
      showModal('Eliminar mascota', function (body) {
        var p = document.createElement('p');
        p.textContent = result.error;
        body.appendChild(p);
        var actions = document.createElement('div');
        actions.className = 'form__actions';
        var confirmBtn = document.createElement('button');
        confirmBtn.className = 'btn btn--danger';
        confirmBtn.id = 'confirmPetDelete';
        confirmBtn.textContent = 'Eliminar de todas formas';
        var cancelBtn = document.createElement('button');
        cancelBtn.className = 'btn btn--secondary';
        cancelBtn.id = 'cancelPetDelete';
        cancelBtn.textContent = 'Cancelar';
        actions.appendChild(confirmBtn);
        actions.appendChild(cancelBtn);
        body.appendChild(actions);
        document.getElementById('confirmPetDelete').addEventListener('click', function () {
          closeModal();
          var data = VetData.loadData();
          data.pets = data.pets.filter(function (p) { return p.id !== id; });
          data.vaccines = data.vaccines.filter(function (v) { return v.petId !== id; });
          VetData.saveData(data);
          renderPetsList();
          showToast('Mascota eliminada', 'success');
        });
        document.getElementById('cancelPetDelete').addEventListener('click', closeModal);
      });
    } else {
      renderPetsList();
      showToast('Mascota eliminada', 'success');
    }
  }

  /* ===== MASCOTAS — Formulario (RF-05, RF-06) ===== */
  function renderPetForm() {
    var isEdit = !!currentPetId;
    document.getElementById('petFormTitle').textContent = isEdit ? 'Editar Mascota' : 'Registrar Mascota';
    document.getElementById('petFormSubmit').textContent = isEdit ? 'Guardar cambios' : 'Registrar';

    if (isEdit) {
      var pet = VetData.getPetById(currentPetId);
      if (pet) {
        document.getElementById('petFormId').value = pet.id;
        document.getElementById('petName').value = pet.name;
        document.getElementById('petSpecies').value = pet.species;
        document.getElementById('petBreed').value = pet.breed || '';
        document.getElementById('petBirthDate').value = pet.birthDate || '';
        document.getElementById('petWeight').value = pet.weight || '';
      }
    } else {
      document.getElementById('petForm').reset();
      document.getElementById('petFormId').value = '';
    }
    clearPetErrors();
  }

  function handlePetSubmit(event) {
    event.preventDefault();
    clearPetErrors();

    var id = document.getElementById('petFormId').value;
    var name = document.getElementById('petName').value.trim();
    var species = document.getElementById('petSpecies').value;
    var breed = document.getElementById('petBreed').value.trim();
    var birthDate = document.getElementById('petBirthDate').value;
    var weight = document.getElementById('petWeight').value;

    var nameErr = validateField(name, [
      { required: true, msg: 'El nombre es requerido' },
      { regex: VALIDATORS.petName, msg: 'Solo letras, números, espacios, . y - (2-50)' },
      { min: 2, msg: 'Mínimo 2 caracteres' }
    ]);
    var speciesErr = validateField(species, [
      { required: true, msg: 'Selecciona una especie' }
    ]);
    var breedErr = breed ? validateField(breed, [
      { max: 50, msg: 'Máximo 50 caracteres' }
    ]) : '';
    var weightErr = weight ? validateField(weight, [
      { regex: VALIDATORS.number, msg: 'Ingresa un número válido' },
      { minVal: 0.01, msg: 'El peso debe ser mayor a 0' },
      { maxVal: 500, msg: 'El peso parece demasiado alto (máx 500 kg)' }
    ]) : '';

    if (nameErr || speciesErr || breedErr || weightErr) {
      if (nameErr) showError('petNameError', nameErr);
      if (speciesErr) showError('petSpeciesError', speciesErr);
      if (breedErr) showError('petBreedError', breedErr);
      if (weightErr) showError('petWeightError', weightErr);
      return;
    }

    if (id) {
      VetData.updatePet(parseInt(id, 10), { name: sanitize(name), species: species, breed: sanitize(breed), birthDate: birthDate, weight: weight ? parseFloat(weight) : null });
      showToast('Mascota actualizada', 'success');
    } else {
      VetData.createPet(currentUser.id, sanitize(name), species, sanitize(breed), birthDate, weight ? parseFloat(weight) : null);
      showToast('Mascota registrada', 'success');
    }
    currentPetId = null;
    navigateTo('pets');
  }

  /* ===== MASCOTAS — Detalle (RF-07, RF-08) ===== */
  function renderPetDetail() {
    var pet = VetData.getPetById(currentPetId);
    if (!pet) { navigateTo('pets'); return; }
    document.getElementById('petDetailName').textContent = pet.name;

    var info = document.getElementById('petDetailInfo');
    info.innerHTML =
      '<div class="pet-detail__item"><span class="pet-detail__label">Especie</span><span class="pet-detail__value">' + speciesLabel(pet.species) + '</span></div>' +
      '<div class="pet-detail__item"><span class="pet-detail__label">Raza</span><span class="pet-detail__value">' + escHtml(pet.breed || '—') + '</span></div>' +
      '<div class="pet-detail__item"><span class="pet-detail__label">Nacimiento</span><span class="pet-detail__value">' + (pet.birthDate ? VetData.formatDate(pet.birthDate) : '—') + '</span></div>' +
      '<div class="pet-detail__item"><span class="pet-detail__label">Peso</span><span class="pet-detail__value">' + (pet.weight ? pet.weight + ' kg' : '—') + '</span></div>';

    renderPetHealthSummary(pet.id);
    renderPetHistory(pet.id);
    renderPetVaccines(pet.id);
    document.getElementById('vaccinePetId').value = pet.id;
    var addBtn = document.getElementById('addVaccineBtn');
    if (currentUser.role === 'cliente') { addBtn.style.display = 'none'; } else { addBtn.style.display = ''; }
  }

  function renderPetHealthSummary(petId) {
    var container = document.getElementById('petHealthSummary');
    container.innerHTML = '';
    var apts = VetData.getAppointmentsByPet(petId);
    var vaccines = VetData.getVaccinesByPet(petId);
    var lastApt = apts.filter(function (a) { return a.status === 'completada'; }).sort(function (a, b) { return b.date.localeCompare(a.date); })[0];
    var lastVaccine = vaccines.sort(function (a, b) { return b.date.localeCompare(a.date); })[0];
    var pet = VetData.getPetById(petId);
    var age = '';
    if (pet && pet.birthDate) {
      var parts = pet.birthDate.split('-');
      var birth = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      var now = new Date();
      var months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
      if (months < 12) { age = months + ' mes' + (months !== 1 ? 'es' : ''); } else { age = Math.floor(months / 12) + ' año' + (Math.floor(months / 12) !== 1 ? 's' : ''); }
    }

    var items = [
      { icon: '🎂', label: 'Edad', value: age || '—' },
      { icon: '⚕', label: 'Última consulta', value: lastApt ? VetData.formatDate(lastApt.date) : 'Sin consultas' },
      { icon: '💉', label: 'Última vacuna', value: lastVaccine ? lastVaccine.name + ' (' + VetData.formatDate(lastVaccine.date) + ')' : 'Sin vacunas' },
      { icon: '📋', label: 'Total consultas', value: String(apts.length) }
    ];

    var row = document.createElement('div');
    row.className = 'health-summary-row';
    items.forEach(function (item) {
      var el = document.createElement('div');
      el.className = 'health-summary-item';
      el.innerHTML = '<span class="health-summary-icon">' + item.icon + '</span><span class="health-summary-label">' + item.label + '</span><span class="health-summary-value">' + item.value + '</span>';
      row.appendChild(el);
    });
    container.appendChild(row);
  }

  function renderPetHistory(petId) {
    var container = document.getElementById('petHistory');
    container.innerHTML = '';
    var apts = VetData.getAppointmentsByPet(petId);
    if (apts.length === 0) {
      container.innerHTML = '<div class="empty-state"><div class="empty-state__text">Sin historial clínico</div></div>';
      return;
    }
    apts.sort(function (a, b) { return b.date.localeCompare(a.date) || b.time.localeCompare(a.time); });
    apts.forEach(function (apt) {
      var vet = VetData.findUserById(apt.vetId);
      var svc = VetData.getServiceById(apt.serviceId);
      var el = document.createElement('div');
      el.className = 'card';
      el.innerHTML =
        '<div class="card__header"><span>' + VetData.formatDate(apt.date) + ' ' + (apt.time || '') + '</span><span class="badge badge--' + apt.status + '">' + VetData.getStatusLabel(apt.status) + '</span></div>' +
        '<div class="card__subtitle">' + (svc ? svc.name : '') + ' — Vet. ' + (vet ? vet.name : '') + '</div>' +
        (apt.notes ? '<div class="card__text" style="margin-top:8px;padding:10px;background:var(--bg-input);border-radius:6px"><strong>Diagnóstico:</strong> ' + escHtml(apt.notes.diagnosis || '') + '<br><strong>Tratamiento:</strong> ' + escHtml(apt.notes.treatment || '') + '</div>' : '');
      container.appendChild(el);
    });
  }

  function renderPetVaccines(petId) {
    var container = document.getElementById('vaccinesList');
    container.innerHTML = '';
    var vaccines = VetData.getVaccinesByPet(petId);
    if (vaccines.length === 0) {
      container.innerHTML = '<div class="empty-state"><div class="empty-state__text">Sin vacunas registradas</div></div>';
      return;
    }
    vaccines.forEach(function (v) {
      var el = document.createElement('div');
      el.className = 'card';
      el.innerHTML =
        '<div class="card__header"><span class="card__title">' + escHtml(v.name) + '</span></div>' +
        '<div class="card__meta">' +
          '<span class="card__text">Aplicación: ' + VetData.formatDate(v.date) + '</span>' +
          (v.nextDate ? '<span class="card__text" style="color:var(--warning)">Próxima: ' + VetData.formatDate(v.nextDate) + '</span>' : '') +
        '</div>';
      container.appendChild(el);
    });
  }

  function renderVaccineForm() {
    document.getElementById('vaccineForm').reset();
  }

  function handleVaccineSubmit(event) {
    event.preventDefault();
    var petId = parseInt(document.getElementById('vaccinePetId').value, 10);
    var name = document.getElementById('vaccineName').value.trim();
    var date = document.getElementById('vaccineDate').value;
    var nextDate = document.getElementById('vaccineNextDate').value;

    if (!name || name.length < 2) { showToast('El nombre de la vacuna es requerido', 'error'); return; }
    if (!date) { showToast('La fecha de aplicación es requerida', 'error'); return; }

    VetData.addVaccine(petId, name, date, nextDate);
    showToast('Vacuna registrada', 'success');
    currentPetId = petId;
    navigateTo('pet-detail');
  }

  /* ===== CITAS — Lista (RF-09 a RF-13, RF-21) ===== */
  function renderAppointments() {
    var container = document.getElementById('appointmentsList');
    container.innerHTML = '';
    var filterEl = document.querySelector('#appointmentFilters .filter-btn--active');
    var filter = filterEl ? filterEl.getAttribute('data-filter') : 'all';
    var query = document.getElementById('appointmentSearch').value;

    var petFilter = document.getElementById('appointmentPetFilter');
    if (petFilter) {
      var currentVal = petFilter.value;
      petFilter.innerHTML = '<option value="">Todas las mascotas</option>';
      var allPets = VetData.getAllPets();
      allPets.sort(function (a, b) { return a.name.localeCompare(b.name); });
      allPets.forEach(function (p) {
        var opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.name + ' (' + speciesLabel(p.species) + ')';
        petFilter.appendChild(opt);
      });
      petFilter.value = currentVal;
      if (!petFilter.getAttribute('data-listener')) {
        petFilter.addEventListener('change', function () { renderAppointments(); });
        petFilter.setAttribute('data-listener', '1');
      }
    }

    var apts;
    if (currentUser.role === 'cliente') {
      apts = VetData.getAppointmentsByOwner(currentUser.id);
    } else if (currentUser.role === 'veterinario') {
      apts = VetData.getAppointmentsByVet(currentUser.id);
    } else {
      apts = VetData.getAllAppointments();
    }

    if (filter && filter !== 'all') {
      apts = apts.filter(function (a) { return a.status === filter; });
    }
    if (petFilter && petFilter.value) {
      var petId = parseInt(petFilter.value, 10);
      apts = apts.filter(function (a) { return a.petId === petId; });
    }
    if (query) {
      var q = query.toLowerCase();
      apts = apts.filter(function (a) {
        var pet = VetData.getPetById(a.petId);
        var owner = VetData.findUserById(a.ownerId);
        var vet = VetData.findUserById(a.vetId);
        return (pet && pet.name.toLowerCase().indexOf(q) !== -1) ||
               (owner && owner.name.toLowerCase().indexOf(q) !== -1) ||
               (vet && vet.name.toLowerCase().indexOf(q) !== -1);
      });
    }

    apts.sort(function (a, b) { return a.date.localeCompare(b.date) || a.time.localeCompare(b.time); });

    if (apts.length === 0) {
      container.innerHTML = '<div class="card-grid--empty"><div><div class="empty-state__text">No hay citas</div></div></div>';
      return;
    }

    apts.forEach(function (apt) {
      var pet = VetData.getPetById(apt.petId);
      var vet = VetData.findUserById(apt.vetId);
      var svc = VetData.getServiceById(apt.serviceId);
      var isOwner = currentUser.role === 'cliente' && apt.ownerId === currentUser.id;
      var isVet = currentUser.role === 'veterinario' && apt.vetId === currentUser.id;

      var card = document.createElement('div');
      card.className = 'card';
      var cardTitle = pet ? escHtml(pet.name) : '?';
      var cardSub = (svc ? escHtml(svc.name) : '?') + ' con ' + (vet ? escHtml(vet.name) : '?');
      card.innerHTML =
        '<div class="card__header">' +
          '<span class="card__title">' + cardTitle + (pet ? ' <span class="card__species">' + speciesLabel(pet.species) + '</span>' : '') + '</span>' +
          '<span class="badge badge--' + apt.status + '">' + VetData.getStatusLabel(apt.status) + '</span>' +
        '</div>' +
        '<div class="card__subtitle">' + cardSub + '</div>' +
        '<div class="card__meta">' +
          '<span class="card__text">' + VetData.formatDate(apt.date) + ' — ' + (apt.time || '') + '</span>' +
        '</div>' +
        '<div class="card__actions">' +
          (apt.status === 'pendiente' || apt.status === 'confirmada' ? '<button class="btn btn--small btn--secondary" data-apt-cancel="' + apt.id + '">Cancelar</button>' : '') +
          ((isVet || currentUser.role === 'admin') && apt.status !== 'completada' && apt.status !== 'cancelada' ? '<button class="btn btn--small btn--primary" data-apt-notes="' + apt.id + '">Notas</button>' : '') +
          (apt.notes && (isOwner || isVet || currentUser.role === 'admin') ? '<button class="btn btn--small btn--secondary" data-apt-view-notes="' + apt.id + '">Ver Notas</button>' : '') +
        '</div>';
      container.appendChild(card);
    });

    container.querySelectorAll('[data-apt-cancel]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = parseInt(btn.getAttribute('data-apt-cancel'), 10);
        showModal('Cancelar cita', function (body) {
          var p = document.createElement('p');
          p.textContent = '¿Estás seguro de cancelar esta cita?';
          body.appendChild(p);
          var actions = document.createElement('div');
          actions.className = 'form__actions';
          var confirmBtn = document.createElement('button');
          confirmBtn.className = 'btn btn--danger modal-confirm-cancel';
          confirmBtn.setAttribute('data-apt-id', id);
          confirmBtn.textContent = 'Cancelar cita';
          var cancelBtn = document.createElement('button');
          cancelBtn.className = 'btn btn--secondary modal-close-btn';
          cancelBtn.textContent = 'Cerrar';
          actions.appendChild(confirmBtn);
          actions.appendChild(cancelBtn);
          body.appendChild(actions);
        });
      });
    });
    container.querySelectorAll('[data-apt-notes]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentAppointmentId = parseInt(btn.getAttribute('data-apt-notes'), 10);
        navigateTo('appointment-notes');
      });
    });
    container.querySelectorAll('[data-apt-view-notes]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = parseInt(btn.getAttribute('data-apt-view-notes'), 10);
        var apt = VetData.getAppointmentById(id);
        if (apt && apt.notes) {
          showModal('Notas Clínicas', function (body) {
            var fields = [
              { label: 'Diagnóstico', value: apt.notes.diagnosis },
              { label: 'Tratamiento', value: apt.notes.treatment },
              { label: 'Observaciones', value: apt.notes.observations }
            ];
            fields.forEach(function (f) {
              var p = document.createElement('p');
              var strong = document.createElement('strong');
              strong.textContent = f.label + ': ';
              p.appendChild(strong);
              p.appendChild(document.createTextNode(f.value || '—'));
              body.appendChild(p);
            });
            var closeBtn = document.createElement('button');
            closeBtn.className = 'btn btn--secondary';
            closeBtn.id = 'closeModalBtn';
            closeBtn.textContent = 'Cerrar';
            body.appendChild(closeBtn);
            document.getElementById('closeModalBtn').addEventListener('click', closeModal);
          });
        }
      });
    });
  }

  /* ===== CITAS — Formulario (RF-09, RF-11) ===== */
  function renderAppointmentForm() {
    var form = document.getElementById('appointmentForm');
    form.reset();
    document.getElementById('appointmentFormId').value = '';
    document.getElementById('appointmentFormTitle').textContent = 'Nueva Cita';
    document.getElementById('appointmentFormSubmit').textContent = 'Agendar';
    document.getElementById('availabilityMsg').hidden = true;

    document.getElementById('appointmentSpecies').value = '';

    var svcSelect = document.getElementById('appointmentService');
    svcSelect.innerHTML = '<option value="">Seleccionar servicio</option>';
    VetData.getServices().forEach(function (s) {
      var opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.name + ' — ' + VetData.formatCurrency(s.price);
      svcSelect.appendChild(opt);
    });

    var vetSelect = document.getElementById('appointmentVet');
    vetSelect.innerHTML = '<option value="">Seleccionar veterinario</option>';
    VetData.getUsersByRole('veterinario').forEach(function (v) {
      var opt = document.createElement('option');
      opt.value = v.id;
      opt.textContent = v.name;
      vetSelect.appendChild(opt);
    });

    document.getElementById('appointmentDate').value = VetData.todayStr();
    document.getElementById('appointmentTime').innerHTML = '<option value="">Seleccionar horario</option>';

    if (!vetSelect.hasAttribute('data-listener')) {
      vetSelect.addEventListener('change', updateAvailableSlots);
      vetSelect.setAttribute('data-listener', '1');
    }
    if (!document.getElementById('appointmentDate').hasAttribute('data-listener')) {
      document.getElementById('appointmentDate').addEventListener('change', updateAvailableSlots);
      document.getElementById('appointmentDate').setAttribute('data-listener', '1');
    }
  }

  function updateAvailableSlots() {
    var vetId = document.getElementById('appointmentVet').value;
    var date = document.getElementById('appointmentDate').value;
    var timeSelect = document.getElementById('appointmentTime');
    var msgBox = document.getElementById('availabilityMsg');

    timeSelect.innerHTML = '<option value="">Seleccionar horario</option>';
    msgBox.hidden = true;

    if (!vetId || !date) return;

    var slots = VetData.getAvailableTimeSlots(parseInt(vetId, 10), date);
    if (slots.length === 0) {
      msgBox.textContent = 'No hay horarios disponibles para esta fecha. Puedes unirte a la lista de espera.';
      msgBox.hidden = false;
      return;
    }
    slots.forEach(function (time) {
      var opt = document.createElement('option');
      opt.value = time;
      opt.textContent = time;
      timeSelect.appendChild(opt);
    });
  }

  function handleAppointmentSubmit(event) {
    event.preventDefault();
    var id = document.getElementById('appointmentFormId').value;
    var species = document.getElementById('appointmentSpecies').value;
    var serviceId = parseInt(document.getElementById('appointmentService').value, 10);
    var vetId = parseInt(document.getElementById('appointmentVet').value, 10);
    var date = document.getElementById('appointmentDate').value;
    var time = document.getElementById('appointmentTime').value;
    var waitlist = document.getElementById('appointmentWaitlist').checked;

    var speciesErr = validateField(species, [
      { required: true, msg: 'Selecciona un tipo de mascota' }
    ]);
    if (speciesErr) { showToast(speciesErr, 'error'); return; }
    if (!serviceId) { showToast('Selecciona un servicio', 'error'); return; }
    if (!vetId) { showToast('Selecciona un veterinario', 'error'); return; }
    var dateErr = validateFutureDate(date);
    if (dateErr) { showToast(dateErr, 'error'); return; }
    if (!time) { showToast('Selecciona un horario', 'error'); return; }

    var petsOfSpecies = VetData.getAllPets().filter(function (p) { return p.species === species; });
    var petId;
    if (petsOfSpecies.length > 0) {
      petId = petsOfSpecies[0].id;
    } else {
      var newPet = VetData.createPet(currentUser.id, species + ' (' + date + ')', species, '', date, null);
      petId = newPet.id;
    }

    var result = VetData.createAppointment(currentUser.id, petId, vetId, serviceId, date, time);
    if (result.error) {
      if (waitlist) {
        VetData.addToWaitlist(currentUser.id, vetId, date, time);
        showToast('Te has unido a la lista de espera', 'info');
      } else {
        showToast(result.error, 'error');
        return;
      }
    } else {
      showToast('Cita agendada exitosamente', 'success');
    }
    navigateTo('appointments');
  }

  /* ===== NOTAS CLÍNICAS (RF-17) ===== */
  function renderNotesForm() {
    var apt = VetData.getAppointmentById(currentAppointmentId);
    if (!apt) { navigateTo('appointments'); return; }

    var pet = VetData.getPetById(apt.petId);
    var vet = VetData.findUserById(apt.vetId);
    var svc = VetData.getServiceById(apt.serviceId);

    document.getElementById('notesAppointmentId').value = apt.id;
    document.getElementById('notesAppointmentInfo').innerHTML =
      '<div class="pet-detail__item"><span class="pet-detail__label">Mascota</span><span class="pet-detail__value">' + (pet ? escHtml(pet.name) : '') + '</span></div>' +
      '<div class="pet-detail__item"><span class="pet-detail__label">Servicio</span><span class="pet-detail__value">' + (svc ? svc.name : '') + '</span></div>' +
      '<div class="pet-detail__item"><span class="pet-detail__label">Veterinario</span><span class="pet-detail__value">' + (vet ? escHtml(vet.name) : '') + '</span></div>' +
      '<div class="pet-detail__item"><span class="pet-detail__label">Fecha</span><span class="pet-detail__value">' + VetData.formatDate(apt.date) + ' ' + (apt.time || '') + '</span></div>';

    if (apt.notes) {
      document.getElementById('notesDiagnosis').value = apt.notes.diagnosis || '';
      document.getElementById('notesTreatment').value = apt.notes.treatment || '';
      document.getElementById('notesObservations').value = apt.notes.observations || '';
    } else {
      document.getElementById('notesDiagnosis').value = '';
      document.getElementById('notesTreatment').value = '';
      document.getElementById('notesObservations').value = '';
    }
  }

  function handleNotesSubmit(event) {
    event.preventDefault();
    var id = parseInt(document.getElementById('notesAppointmentId').value, 10);
    var diagnosis = document.getElementById('notesDiagnosis').value.trim();
    var treatment = document.getElementById('notesTreatment').value.trim();
    var observations = document.getElementById('notesObservations').value.trim();

    VetData.updateAppointment(id, { notes: { diagnosis: diagnosis, treatment: treatment, observations: observations }, status: 'completada' });
    showToast('Notas guardadas y cita completada', 'success');
    navigateTo('appointments');
  }

  /* ===== CALENDARIO (RF-14) ===== */
  function renderCalendar() {
    updateCalendarTitle();
    if (calendarView === 'month') renderMonthView();
    else if (calendarView === 'week') renderWeekView();
    else renderDayView();
  }

  function updateCalendarTitle() {
    var months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    document.getElementById('calTitle').textContent = months[calendarDate.getMonth()] + ' ' + calendarDate.getFullYear();
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function renderMonthView() {
    var grid = document.getElementById('calendarGrid');
    grid.innerHTML = '';
    var year = calendarDate.getFullYear();
    var month = calendarDate.getMonth();
    var firstDay = new Date(year, month, 1).getDay();
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var today = VetData.todayStr();
    var apts = VetData.getAppointmentsForMonth(year, month + 1);

    var header = document.createElement('div');
    header.className = 'calendar-header';
    ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].forEach(function (d) {
      var dayEl = document.createElement('div');
      dayEl.className = 'calendar-header__day';
      dayEl.textContent = d;
      header.appendChild(dayEl);
    });
    grid.appendChild(header);

    var body = document.createElement('div');
    body.className = 'calendar-body';
    var totalDays = firstDay + daysInMonth;
    var rows = Math.ceil(totalDays / 7);
    var dayNum = 1 - firstDay;

    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < 7; c++) {
        var dateObj = new Date(year, month, dayNum);
        var dateStr = dateObj.getFullYear() + '-' + pad(dateObj.getMonth() + 1) + '-' + pad(dateObj.getDate());
        var dayEl = document.createElement('div');
        dayEl.className = 'calendar-day';
        if (dayNum < 1 || dayNum > daysInMonth) dayEl.classList.add('calendar-day--other');
        if (dateStr === today) dayEl.classList.add('calendar-day--today');
        dayEl.setAttribute('data-date', dateStr);

        var numEl = document.createElement('div');
        numEl.className = 'calendar-day__number';
        numEl.textContent = (dayNum >= 1 && dayNum <= daysInMonth) ? '' + dayNum : '';
        dayEl.appendChild(numEl);

        if (dayNum >= 1 && dayNum <= daysInMonth) {
          var dayApts = apts.filter(function (a) { return a.date === dateStr; });
          dayApts.slice(0, 3).forEach(function (a) {
            var pet = VetData.getPetById(a.petId);
            var eventEl = document.createElement('div');
            eventEl.className = 'calendar-day__event calendar-day__event--' + a.status;
            eventEl.textContent = (pet ? pet.name : '?') + ' — ' + (a.time || '');
            dayEl.appendChild(eventEl);
          });
          if (dayApts.length > 3) {
            var moreEl = document.createElement('div');
            moreEl.style.cssText = 'font-size:0.65rem;color:var(--text-dim)';
            moreEl.textContent = '+' + (dayApts.length - 3) + ' más';
            dayEl.appendChild(moreEl);
          }
        }
        body.appendChild(dayEl);
        dayNum++;
      }
    }
    grid.appendChild(body);

    grid.querySelectorAll('.calendar-day').forEach(function (el) {
      el.addEventListener('click', function () {
        var date = el.getAttribute('data-date');
        if (date) {
          calendarDate = new Date(date + 'T12:00:00');
          calendarView = 'day';
          renderCalendar();
        }
      });
    });
  }

  function renderWeekView() {
    var grid = document.getElementById('calendarGrid');
    grid.innerHTML = '';
    var startOfWeek = new Date(calendarDate);
    startOfWeek.setDate(calendarDate.getDate() - calendarDate.getDay());
    var hours = [];
    for (var h = 8; h <= 18; h++) { hours.push(h); }
    var dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

    var header = document.createElement('div');
    header.className = 'calendar-header';
    var emptyHeader = document.createElement('div');
    emptyHeader.className = 'calendar-header__day';
    header.appendChild(emptyHeader);
    for (var d = 0; d < 7; d++) {
      var wd = new Date(startOfWeek);
      wd.setDate(startOfWeek.getDate() + d);
      var dayEl = document.createElement('div');
      dayEl.className = 'calendar-header__day';
      dayEl.textContent = dayNames[d] + ' ' + wd.getDate();
      header.appendChild(dayEl);
    }
    grid.appendChild(header);

    var weekView = document.createElement('div');
    weekView.className = 'calendar-week-view';

    hours.forEach(function (h) {
      var row = document.createElement('div');
      row.className = 'calendar-week-row';
      var timeEl = document.createElement('div');
      timeEl.className = 'calendar-week-row__time';
      timeEl.textContent = pad(h) + ':00';
      row.appendChild(timeEl);

      for (var d = 0; d < 7; d++) {
        var wd = new Date(startOfWeek);
        wd.setDate(startOfWeek.getDate() + d);
        var dateStr = wd.getFullYear() + '-' + pad(wd.getMonth() + 1) + '-' + pad(wd.getDate());
        var timeStr = pad(h) + ':00';

        var cell = document.createElement('div');
        cell.className = 'calendar-week-row__cell';
        var apts = VetData.getAllAppointments().filter(function (a) {
          return a.date === dateStr && a.time === timeStr && a.status !== 'cancelada';
        });
        apts.forEach(function (a) {
          var pet = VetData.getPetById(a.petId);
          var eventEl = document.createElement('div');
          eventEl.className = 'calendar-day__event calendar-day__event--' + a.status;
          eventEl.textContent = pet ? pet.name : '?';
          cell.appendChild(eventEl);
        });
        row.appendChild(cell);
      }
      weekView.appendChild(row);
    });
    grid.appendChild(weekView);
  }

  function renderDayView() {
    var grid = document.getElementById('calendarGrid');
    grid.innerHTML = '';
    var dateStr = calendarDate.getFullYear() + '-' + pad(calendarDate.getMonth() + 1) + '-' + pad(calendarDate.getDate());

    var apts = VetData.getAppointmentsForDate(dateStr);
    apts.sort(function (a, b) { return (a.time || '').localeCompare(b.time || ''); });

    var hours = [];
    for (var h = 8; h <= 18; h++) { hours.push(h); }

    var dayView = document.createElement('div');
    dayView.className = 'calendar-day-view';

    hours.forEach(function (h) {
      var timeStr = pad(h) + ':00';
      var hourApts = apts.filter(function (a) { return a.time && a.time.indexOf(pad(h)) === 0; });

      var row = document.createElement('div');
      row.className = 'calendar-day-row';
      var timeEl = document.createElement('div');
      timeEl.className = 'calendar-week-row__time';
      timeEl.textContent = timeStr;
      row.appendChild(timeEl);

      var cell = document.createElement('div');
      cell.className = 'calendar-week-row__cell';
      cell.style.cssText = 'min-height:60px;padding:4px';

      hourApts.forEach(function (a) {
        var pet = VetData.getPetById(a.petId);
        var svc = VetData.getServiceById(a.serviceId);
        var eventEl = document.createElement('div');
        eventEl.style.cssText = 'background:var(--primary-bg);border-radius:4px;padding:6px 10px;margin-bottom:2px;font-size:0.8rem;border-left:3px solid var(--primary)';
        var strong = document.createElement('strong');
        strong.textContent = pet ? pet.name : '?';
        eventEl.appendChild(strong);
        var sep = document.createTextNode(' — ' + (svc ? svc.name : ''));
        eventEl.appendChild(sep);
        var badge = document.createElement('span');
        badge.className = 'badge badge--' + a.status;
        badge.textContent = VetData.getStatusLabel(a.status);
        eventEl.appendChild(badge);
        cell.appendChild(eventEl);
      });
      row.appendChild(cell);
      dayView.appendChild(row);
    });
    grid.appendChild(dayView);
  }

  /* ===== SERVICIOS (RF-19) ===== */
  function renderServices() {
    var container = document.getElementById('servicesList');
    container.innerHTML = '';
    var services = VetData.getServices();
    if (services.length === 0) {
      container.innerHTML = '<div class="card-grid--empty">No hay servicios configurados</div>';
      return;
    }
    services.forEach(function (s) {
      var card = document.createElement('div');
      card.className = 'card';
      card.innerHTML =
        '<div class="card__header"><span class="card__title">' + escHtml(s.name) + '</span><span style="font-weight:700;color:var(--primary)">' + VetData.formatCurrency(s.price) + '</span></div>' +
        '<div class="card__text">' + escHtml(s.description || '') + '</div>' +
        '<div class="card__meta"><span class="card__text">Duración: ' + s.duration + ' min</span></div>' +
        '<div class="card__actions">' +
          '<button class="btn btn--small btn--secondary" data-svc-edit=\'' + JSON.stringify(s) + '\'>Editar</button>' +
          '<button class="btn btn--small btn--danger" data-svc-delete="' + s.id + '">Eliminar</button>' +
        '</div>';
      container.appendChild(card);
    });

    container.querySelectorAll('[data-svc-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var svc = JSON.parse(btn.getAttribute('data-svc-edit'));
        showServiceModal(svc);
      });
    });
    container.querySelectorAll('[data-svc-delete]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = parseInt(btn.getAttribute('data-svc-delete'), 10);
        VetData.deleteService(id);
        renderServices();
        showToast('Servicio eliminado', 'success');
      });
    });
  }

  function showServiceModal(svc) {
    var isEdit = !!svc;
    showModal(isEdit ? 'Editar Servicio' : 'Nuevo Servicio', function (body) {
      var form = document.createElement('form');
      form.id = 'serviceModalForm';
      form.className = 'form';

      function addField(labelText, inputEl) {
        var group = document.createElement('div');
        group.className = 'form__group';
        var label = document.createElement('label');
        label.className = 'form__label';
        label.textContent = labelText;
        group.appendChild(label);
        group.appendChild(inputEl);
        return group;
      }

      var nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.id = 'svcName';
      nameInput.className = 'form__input';
      nameInput.placeholder = 'Nombre del servicio';
      nameInput.value = isEdit ? svc.name : '';
      form.appendChild(addField('Nombre *', nameInput));

      var row = document.createElement('div');
      row.className = 'form__row';

      var durInput = document.createElement('input');
      durInput.type = 'number';
      durInput.id = 'svcDuration';
      durInput.className = 'form__input';
      durInput.placeholder = '30';
      durInput.min = '5';
      durInput.max = '480';
      durInput.value = isEdit ? svc.duration : '30';
      row.appendChild(addField('Duración (min) *', durInput));

      var priceInput = document.createElement('input');
      priceInput.type = 'number';
      priceInput.id = 'svcPrice';
      priceInput.className = 'form__input';
      priceInput.placeholder = 'Ej: 5000';
      priceInput.min = '0';
      priceInput.step = '100';
      priceInput.value = isEdit ? svc.price : '';
      row.appendChild(addField('Precio ($) *', priceInput));

      form.appendChild(row);

      var descTextarea = document.createElement('textarea');
      descTextarea.id = 'svcDescription';
      descTextarea.className = 'form__textarea';
      descTextarea.placeholder = 'Descripción del servicio';
      descTextarea.textContent = isEdit ? svc.description || '' : '';
      form.appendChild(addField('Descripción', descTextarea));

      var actions = document.createElement('div');
      actions.className = 'form__actions';
      var submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.className = 'btn btn--primary';
      submitBtn.textContent = 'Guardar';
      actions.appendChild(submitBtn);
      form.appendChild(actions);

      body.appendChild(form);

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = nameInput.value.trim();
        var duration = parseInt(durInput.value, 10);
        var price = parseInt(priceInput.value, 10);
        var description = descTextarea.value.trim();

        var nameErr = validateField(name, [
          { required: true, msg: 'El nombre es requerido' },
          { min: 2, msg: 'Mínimo 2 caracteres' },
          { max: 100, msg: 'Máximo 100 caracteres' }
        ]);
        var durErr = validateField(String(duration), [
          { required: true, msg: 'La duración es requerida' },
          { regex: VALIDATORS.positiveInt, msg: 'Debe ser un número entero positivo' }
        ]);
        var priceErr = validateField(String(price), [
          { required: true, msg: 'El precio es requerido' },
          { regex: VALIDATORS.positiveInt, msg: 'Debe ser un número entero positivo' }
        ]);

        if (nameErr || durErr || priceErr) {
          showToast(nameErr || durErr || priceErr, 'error');
          return;
        }

        if (isEdit) {
          VetData.updateService(svc.id, { name: sanitize(name), duration: duration, price: price, description: sanitize(description) });
        } else {
          VetData.createService(sanitize(name), duration, price, sanitize(description));
        }
        closeModal();
        renderServices();
        showToast(isEdit ? 'Servicio actualizado' : 'Servicio creado', 'success');
      });
    });
  }

  /* ===== USUARIOS (admin) ===== */
  function renderUsers() {
    var container = document.getElementById('usersList');
    container.innerHTML = '';
    var users = VetData.getAllUsers();
    users.forEach(function (u) {
      var card = document.createElement('div');
      card.className = 'card';
      card.innerHTML =
        '<div class="card__header"><span class="card__title">' + escHtml(u.name) + '</span><span class="badge" style="background:rgba(99,102,241,0.1);color:var(--secondary)">' + VetData.getRoleLabel(u.role) + '</span></div>' +
        '<div class="card__text">' + escHtml(u.email) + (u.phone ? ' | ' + escHtml(u.phone) : '') + '</div>';
      container.appendChild(card);
    });
  }

  /* ===== REPORTES (RF-20) ===== */
  function renderReports() {
    var vetSelect = document.getElementById('reportVet');
    vetSelect.innerHTML = '<option value="">Todos</option>';
    VetData.getUsersByRole('veterinario').forEach(function (v) {
      var opt = document.createElement('option');
      opt.value = v.id;
      opt.textContent = v.name;
      vetSelect.appendChild(opt);
    });
    document.getElementById('reportResults').innerHTML = '';
  }

  function applyReportFilters() {
    var dateFrom = document.getElementById('reportDateFrom').value;
    var dateTo = document.getElementById('reportDateTo').value;
    var vetId = document.getElementById('reportVet').value;
    var species = document.getElementById('reportSpecies').value;

    var data = VetData.getReportData(dateFrom, dateTo, vetId, species);
    var container = document.getElementById('reportResults');
    container.innerHTML = '';

    if (data.length === 0) {
      container.innerHTML = '<div class="card-grid--empty">No se encontraron registros</div>';
      return;
    }

    data.sort(function (a, b) { return a.date.localeCompare(b.date) || a.time.localeCompare(b.time); });
    data.forEach(function (apt) {
      var pet = VetData.getPetById(apt.petId);
      var owner = VetData.findUserById(apt.ownerId);
      var vet = VetData.findUserById(apt.vetId);
      var svc = VetData.getServiceById(apt.serviceId);
      var card = document.createElement('div');
      card.className = 'card';
      card.innerHTML =
        '<div class="card__header"><span class="card__title">' + (pet ? escHtml(pet.name) : '?') + '</span><span class="badge badge--' + apt.status + '">' + VetData.getStatusLabel(apt.status) + '</span></div>' +
        '<div class="card__text">' + VetData.formatDate(apt.date) + ' ' + (apt.time || '') + ' — ' + (svc ? svc.name : '') + '</div>' +
        '<div class="card__text">Dueño: ' + (owner ? escHtml(owner.name) : '?') + ' | Vet: ' + (vet ? escHtml(vet.name) : '?') + '</div>';
      container.appendChild(card);
    });

    window.__reportData = data;
  }

  function exportCsv() {
    var data = window.__reportData || VetData.getAllAppointments();
    if (data.length === 0) { showToast('No hay datos para exportar', 'error'); return; }
    var csv = VetData.exportToCsv(data);
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'reporte_citas_' + VetData.todayStr() + '.csv';
    link.click();
    showToast('Reporte exportado', 'success');
  }

  /* ===== PERFIL (RF-04) ===== */
  function renderProfile() {
    if (!currentUser) return;
    document.getElementById('profileName').value = currentUser.name;
    document.getElementById('profileEmail').value = currentUser.email;
    document.getElementById('profilePhone').value = currentUser.phone || '';
    document.getElementById('profileAddress').value = currentUser.address || '';
    clearErrors();
  }

  function handleProfileSubmit(event) {
    event.preventDefault();
    var name = document.getElementById('profileName').value.trim();
    var phone = document.getElementById('profilePhone').value.trim();
    var address = document.getElementById('profileAddress').value.trim();

    if (name.length < 2) {
      showError('profileNameError', 'El nombre debe tener al menos 2 caracteres');
      return;
    }

    VetData.updateUser(currentUser.id, { name: name, phone: phone, address: address });
    currentUser = VetData.findUserById(currentUser.id);
    updateSidebarUser();
    showToast('Perfil actualizado', 'success');
  }

  /* ===== LISTA DE ESPERA (RF-16) ===== */
  function renderWaitlist() {
    var container = document.getElementById('waitlistContainer');
    container.innerHTML = '';
    var list = VetData.getWaitlist();
    if (list.length === 0) {
      container.innerHTML = '<div class="card-grid--empty"><div><div class="empty-state__text">No hay solicitudes en lista de espera</div></div></div>';
      return;
    }
    list.forEach(function (w) {
      var owner = VetData.findUserById(w.ownerId);
      var vet = VetData.findUserById(w.vetId);
      var el = document.createElement('div');
      el.className = 'card';
      el.innerHTML =
        '<div class="card__header"><span class="card__title">' + (owner ? escHtml(owner.name) : '?') + '</span></div>' +
        '<div class="card__text">Vet: ' + (vet ? escHtml(vet.name) : '?') + ' — ' + VetData.formatDate(w.date) + ' ' + w.time + '</div>' +
        '<div class="card__actions"><button class="btn btn--small btn--primary" data-waitlist-assign="' + w.id + '">Asignar turno</button></div>';
      container.appendChild(el);
    });
    container.querySelectorAll('[data-waitlist-assign]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = parseInt(btn.getAttribute('data-waitlist-assign'), 10);
        var data = VetData.loadData();
        var entry = data.waitlist.find(function (w) { return w.id === id; });
        if (!entry) return;
        var available = VetData.isTimeSlotAvailable(entry.vetId, entry.date, entry.time);
        if (!available) {
          showToast('El horario ya no está disponible', 'error');
          return;
        }
        var result = VetData.createAppointment(entry.ownerId, 0, entry.vetId, 1, entry.date, entry.time);
        if (!result.error) {
          VetData.removeFromWaitlist(id);
          renderWaitlist();
          showToast('Turno asignado desde lista de espera', 'success');
        } else {
          showToast(result.error, 'error');
        }
      });
    });
  }

  /* ===== AUTENTICACIÓN ===== */
  function handleLogin(event) {
    event.preventDefault();
    clearErrors();
    var email = document.getElementById('loginEmail').value.trim();
    var password = document.getElementById('loginPassword').value;

    var emailErr = validateField(email, [
      { required: true, msg: 'Ingresa tu correo' },
      { regex: VALIDATORS.email, msg: 'Formato de correo inválido' }
    ]);
    var passErr = validateField(password, [
      { required: true, msg: 'Ingresa tu contraseña' }
    ]);
    if (emailErr || passErr) {
      if (emailErr) showError('loginEmailError', emailErr);
      if (passErr) showError('loginPasswordError', passErr);
      return;
    }

    var user = VetData.findUserByEmail(email);
    if (!user || user.password !== password) {
      document.getElementById('loginError').textContent = 'Credenciales incorrectas';
      return;
    }
    document.getElementById('loginError').textContent = '';
    currentUser = user;
    VetData.setSession(user.id, user.role);
    showMainApp();
    navigateTo(getDefaultView());
    showToast('Bienvenido, ' + user.name, 'success');
  }

  function handleRegister(event) {
    event.preventDefault();
    clearErrors();
    var name = document.getElementById('regName').value.trim();
    var email = document.getElementById('regEmail').value.trim();
    var phone = document.getElementById('regPhone').value.trim();
    var password = document.getElementById('regPassword').value;

    var nameErr = validateField(name, [
      { required: true, msg: 'Ingresa tu nombre' },
      { regex: VALIDATORS.name, msg: 'Solo letras y espacios (2-50 caracteres)' }
    ]);
    var emailErr = validateField(email, [
      { required: true, msg: 'Ingresa tu correo' },
      { regex: VALIDATORS.email, msg: 'Formato de correo inválido' }
    ]);
    var phoneErr = phone ? validateField(phone, [
      { regex: VALIDATORS.phone, msg: 'Formato de teléfono inválido' }
    ]) : '';
    var passErr = validateField(password, [
      { required: true, msg: 'Ingresa una contraseña' },
      { regex: VALIDATORS.password, msg: 'Mínimo 6 caracteres' }
    ]);

    if (nameErr || emailErr || phoneErr || passErr) {
      if (nameErr) showError('regNameError', nameErr);
      if (emailErr) showError('regEmailError', emailErr);
      if (phoneErr) showError('regPhoneError', phoneErr);
      if (passErr) showError('regPasswordError', passErr);
      return;
    }

    var result = VetData.createUser(sanitize(name), email, sanitize(phone), password);
    if (result.error) {
      showError('regEmailError', result.error);
      return;
    }
    showToast('Cuenta creada. Inicia sesión.', 'success');
    navigateTo('login');
    document.getElementById('loginEmail').value = email;
  }

  function handleRecovery(event) {
    event.preventDefault();
    clearErrors();
    var email = document.getElementById('recoveryEmail').value.trim();
    if (!email || email.indexOf('@') === -1) {
      showError('recoveryEmailError', 'Ingresa un correo válido');
      return;
    }
    document.getElementById('recoveryForm').hidden = true;
    document.getElementById('recoverySuccess').hidden = false;
  }

  function handleLogout() {
    currentUser = null;
    VetData.clearSession();
    showAuth();
    navigateTo('login');
    showToast('Sesión cerrada', 'info');
  }

  /* ===================================================
     Validadores reutilizables (RF: validación avanzada)
     Expresiones regulares + función validateField + sanitize
     =================================================== */
  var VALIDATORS = {
    email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    phone: /^[\d\s\+\-\(\)]{7,20}$/,
    name: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{2,50}$/,
    petName: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s\.\-]{1,50}$/,
    password: /^.{6,}$/,
    number: /^\d+(\.\d+)?$/,
    positiveInt: /^[1-9]\d*$/
  };

  function validateField(value, rules) {
    for (var i = 0; i < rules.length; i++) {
      var rule = rules[i];
      if (rule.required && !value) return rule.msg;
      if (rule.regex && !rule.regex.test(value)) return rule.msg;
      if (rule.min != null && value.length < rule.min) return rule.msg;
      if (rule.max != null && value.length > rule.max) return rule.msg;
      if (rule.minVal != null && parseFloat(value) < rule.minVal) return rule.msg;
      if (rule.maxVal != null && parseFloat(value) > rule.maxVal) return rule.msg;
    }
    return '';
  }

  function validateFutureDate(dateStr) {
    if (!dateStr) return 'La fecha es requerida';
    var parts = dateStr.split('-');
    if (parts.length !== 3) return 'Formato de fecha inválido';
    var inputDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    if (isNaN(inputDate.getTime())) return 'Fecha inválida';
    if (inputDate < today) return 'La fecha debe ser hoy o futura';
    return '';
  }

  function sanitize(str) {
    if (typeof str !== 'string') return '';
    return str.replace(/[<>"']/g, function (c) {
      return { '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c;
    });
  }

  /* ===== UI Helpers ===== */
  function escHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function showToast(message, type) {
    var container = document.getElementById('toastContainer');
    var toast = document.createElement('div');
    toast.className = 'toast toast--' + (type || 'info');
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s';
      setTimeout(function () { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 300);
    }, 3000);
  }

  function showModal(title, buildContent) {
    var overlay = document.getElementById('modalOverlay');
    document.getElementById('modalTitle').textContent = title;
    var body = document.getElementById('modalBody');
    body.innerHTML = '';
    if (typeof buildContent === 'function') {
      buildContent(body);
    }
    overlay.hidden = false;
  }

  function showModalHtml(title, html) {
    var overlay = document.getElementById('modalOverlay');
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = html;
    overlay.hidden = false;
  }

  function closeModal() {
    document.getElementById('modalOverlay').hidden = true;
  }

  function showError(id, msg) {
    var el = document.getElementById(id);
    if (el) el.textContent = msg;
  }

  function clearErrors() {
    document.querySelectorAll('.form__error').forEach(function (el) { el.textContent = ''; });
    document.querySelectorAll('.form__input--error').forEach(function (el) { el.classList.remove('form__input--error'); });
    document.getElementById('loginError').textContent = '';
  }

  function clearPetErrors() {
    document.getElementById('petNameError').textContent = '';
    document.getElementById('petSpeciesError').textContent = '';
    document.getElementById('petBreedError').textContent = '';
    document.getElementById('petWeightError').textContent = '';
  }

  /* ===== Event Binding ===== */
  function bindEvents() {
    /* Auth */
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    document.getElementById('recoveryForm').addEventListener('submit', handleRecovery);
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);

    /* Navegación pública */
    document.querySelectorAll('[data-nav]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        var view = el.getAttribute('data-nav');
        if (currentUser) {
          navigateTo(view);
        } else {
          if (view === 'register') {
            document.getElementById('view-login').hidden = true;
            document.getElementById('view-register').hidden = false;
            document.getElementById('view-recovery').hidden = true;
          } else if (view === 'recovery') {
            document.getElementById('view-login').hidden = true;
            document.getElementById('view-register').hidden = true;
            document.getElementById('view-recovery').hidden = false;
            document.getElementById('recoveryForm').hidden = false;
            document.getElementById('recoverySuccess').hidden = true;
          } else {
            document.getElementById('view-login').hidden = false;
            document.getElementById('view-register').hidden = true;
            document.getElementById('view-recovery').hidden = true;
          }
        }
      });
    });

    /* Sidebar toggle */
    document.getElementById('sidebarToggle').addEventListener('click', function () {
      var sidebar = document.getElementById('sidebar');
      var expanded = sidebar.classList.toggle('sidebar--open');
      this.setAttribute('aria-expanded', expanded);
    });

    /* Cerrar sidebar al hacer clic fuera en mobile */
    document.addEventListener('click', function (e) {
      var sidebar = document.getElementById('sidebar');
      var toggle = document.getElementById('sidebarToggle');
      if (window.innerWidth <= 768 && sidebar.classList.contains('sidebar--open')) {
        if (!sidebar.contains(e.target) && !toggle.contains(e.target)) {
          closeSidebarMobile();
        }
      }
    });

    /* Mascotas */
    document.getElementById('addPetBtn').addEventListener('click', function () { currentPetId = null; navigateTo('pet-form'); });
    document.getElementById('petForm').addEventListener('submit', handlePetSubmit);
    document.getElementById('petFormCancel').addEventListener('click', function () { navigateTo('pets'); });
    document.getElementById('petDetailBack').addEventListener('click', function () { navigateTo('pets'); });
    document.getElementById('petSearch').addEventListener('input', function () {
      renderPetsList();
    });

    /* Vacunas */
    document.getElementById('addVaccineBtn').addEventListener('click', function () { navigateTo('vaccine-form'); });
    document.getElementById('vaccineForm').addEventListener('submit', handleVaccineSubmit);
    document.getElementById('vaccineFormCancel').addEventListener('click', function () { navigateTo('pet-detail'); });

    /* Tabs mascota */
    document.querySelectorAll('#petTabs .tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        document.querySelectorAll('#petTabs .tab').forEach(function (t) { t.classList.remove('tab--active'); t.setAttribute('aria-selected', 'false'); });
        tab.classList.add('tab--active');
        tab.setAttribute('aria-selected', 'true');
        var target = tab.getAttribute('data-tab');
        document.getElementById('petHistory').hidden = target !== 'history';
        document.getElementById('petHistory').classList.toggle('tab-content--active', target === 'history');
        document.getElementById('petVaccines').hidden = target !== 'vaccines';
      });
    });

    /* Citas */
    document.getElementById('addAppointmentBtn').addEventListener('click', function () { currentAppointmentId = null; navigateTo('appointment-form'); });
    document.getElementById('appointmentForm').addEventListener('submit', handleAppointmentSubmit);
    document.getElementById('appointmentFormCancel').addEventListener('click', function () { navigateTo('appointments'); });

    document.querySelectorAll('#appointmentFilters .filter-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('#appointmentFilters .filter-btn').forEach(function (b) { b.classList.remove('filter-btn--active'); });
        btn.classList.add('filter-btn--active');
        renderAppointments();
      });
    });
    document.getElementById('appointmentSearch').addEventListener('input', function () {
      renderAppointments();
    });

    /* Notas */
    document.getElementById('notesForm').addEventListener('submit', handleNotesSubmit);
    document.getElementById('notesBackBtn').addEventListener('click', function () { navigateTo('appointments'); });

    /* Calendario */
    document.getElementById('calPrev').addEventListener('click', function () {
      if (calendarView === 'month') { calendarDate.setMonth(calendarDate.getMonth() - 1); }
      else if (calendarView === 'week') { calendarDate.setDate(calendarDate.getDate() - 7); }
      else { calendarDate.setDate(calendarDate.getDate() - 1); }
      renderCalendar();
    });
    document.getElementById('calNext').addEventListener('click', function () {
      if (calendarView === 'month') { calendarDate.setMonth(calendarDate.getMonth() + 1); }
      else if (calendarView === 'week') { calendarDate.setDate(calendarDate.getDate() + 7); }
      else { calendarDate.setDate(calendarDate.getDate() + 1); }
      renderCalendar();
    });
    document.querySelectorAll('[data-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        calendarView = btn.getAttribute('data-view');
        renderCalendar();
      });
    });

    /* Servicios */
    document.getElementById('addServiceBtn').addEventListener('click', function () { showServiceModal(null); });

    /* Reportes */
    document.getElementById('applyReportFilters').addEventListener('click', applyReportFilters);
    document.getElementById('exportCsvBtn').addEventListener('click', exportCsv);

    /* Perfil */
    document.getElementById('profileForm').addEventListener('submit', handleProfileSubmit);

    /* Modal */
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('modalOverlay').addEventListener('click', function (e) {
      if (e.target === this) closeModal();
    });
    document.getElementById('modalOverlay').addEventListener('click', function (e) {
      if (e.target.classList.contains('modal-close-btn')) closeModal();
      if (e.target.classList.contains('modal-confirm-cancel')) {
        var id = parseInt(e.target.getAttribute('data-apt-id'), 10);
        if (id) {
          closeModal();
          VetData.cancelAppointment(id);
          renderAppointments();
          showToast('Cita cancelada', 'success');
        }
      }
    });

    /* Tecla Escape */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeModal();
    });
  }

  /* ===== Arranque ===== */
  document.addEventListener('DOMContentLoaded', init);
})();
