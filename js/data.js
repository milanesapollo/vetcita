/* ===================================================
   VetCita — Módulo de Datos (data.js)
   Gestiona almacenamiento, CRUD y lógica de datos.
   Funciones modulares y reutilizables.
   =================================================== */
var VetData = (function () {
  'use strict';

  var STORE = 'vetcita_data';
  var SESSION = 'vetcita_session';

  /* Datos semilla que se cargan si no hay datos previos */
  var defaultData = {
    users: [
      { id: 1, name: 'Admin VetCita', email: 'admin@vetcita.com', phone: '+52 55 1111 1111', password: 'admin123', role: 'admin', address: '', createdAt: Date.now() - 86400000 * 30 },
      { id: 2, name: 'Dr. Laura García', email: 'laura@vetcita.com', phone: '+52 55 2222 2222', password: 'vet123', role: 'veterinario', address: '', createdAt: Date.now() - 86400000 * 25 },
      { id: 3, name: 'Dr. Carlos Mendoza', email: 'carlos@vetcita.com', phone: '+52 55 3333 3333', password: 'vet123', role: 'veterinario', address: '', createdAt: Date.now() - 86400000 * 20 },
      { id: 5, name: 'Dra. Mariana Rojas', email: 'mariana@vetcita.com', phone: '+52 55 5555 5555', password: 'vet123', role: 'veterinario', address: '', createdAt: Date.now() - 86400000 * 18 },
      { id: 6, name: 'Dr. Roberto Sánchez', email: 'roberto@vetcita.com', phone: '+52 55 6666 6666', password: 'vet123', role: 'veterinario', address: '', createdAt: Date.now() - 86400000 * 14 },
      { id: 7, name: 'Dra. Fernanda Torres', email: 'fernanda@vetcita.com', phone: '+52 55 7777 7777', password: 'vet123', role: 'veterinario', address: '', createdAt: Date.now() - 86400000 * 10 },
      { id: 8, name: 'Dr. Miguel Ángel Ruiz', email: 'miguel@vetcita.com', phone: '+52 55 8888 8888', password: 'vet123', role: 'veterinario', address: '', createdAt: Date.now() - 86400000 * 7 },
      { id: 9, name: 'Dra. Patricia Vega', email: 'patricia@vetcita.com', phone: '+52 55 9999 9999', password: 'vet123', role: 'veterinario', address: '', createdAt: Date.now() - 86400000 * 5 },
      { id: 4, name: 'Ana López', email: 'ana@email.com', phone: '+52 55 4444 4444', password: 'cliente123', role: 'cliente', address: 'Av. Principal 123', createdAt: Date.now() - 86400000 * 15 },
      { id: 10, name: 'Pedro Ramírez', email: 'pedro@email.com', phone: '+52 55 1010 1010', password: 'cliente123', role: 'cliente', address: 'Calle Secundaria 456', createdAt: Date.now() - 86400000 * 12 },
      { id: 11, name: 'María González', email: 'maria@email.com', phone: '+52 55 2020 2020', password: 'cliente123', role: 'cliente', address: 'Blvd. Central 789', createdAt: Date.now() - 86400000 * 8 }
    ],
    pets: [],
    appointments: [],
    services: [
      { id: 1, name: 'Consulta General', duration: 30, price: 5000, description: 'Revisión general del estado de salud' },
      { id: 2, name: 'Vacunación Completa', duration: 30, price: 6500, description: 'Esquema completo de vacunación' },
      { id: 3, name: 'Cirugía General', duration: 90, price: 15000, description: 'Procedimientos quirúrgicos programados' },
      { id: 4, name: 'Estética/Grooming Premium', duration: 60, price: 8000, description: 'Baño medicinal, corte y peluquería especializada' },
      { id: 5, name: 'Consulta de Urgencia', duration: 30, price: 7000, description: 'Atención inmediata para emergencias' },
      { id: 6, name: 'Ecografía', duration: 45, price: 12000, description: 'Estudio ecográfico completo' },
      { id: 7, name: 'Análisis Clínicos', duration: 20, price: 5500, description: 'Perfil sanguíneo y análisis de laboratorio' },
      { id: 8, name: 'Cirugía de Tejidos', duration: 120, price: 25000, description: 'Cirugía especializada de tejidos blandos' },
      { id: 9, name: 'Hospitalización por Día', duration: 1440, price: 18000, description: 'Hospitalización con monitoreo continuo (24h)' },
      { id: 10, name: 'Consulta Especializada', duration: 45, price: 10000, description: 'Atención con especialista en cardiología/neurología' }
    ],
    vaccines: [],
    waitlist: [],
    vetSchedules: {}
  };

  function getData() {
    var raw = localStorage.getItem(STORE);
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        return parsed;
      } catch (e) {}
    }
    return null;
  }

  function saveData(data) {
    try {
      localStorage.setItem(STORE, JSON.stringify(data));
    } catch (e) {}
  }

  function loadData() {
    var data = getData();
    if (!data) {
      data = JSON.parse(JSON.stringify(defaultData));
      saveData(data);
    }
    return data;
  }

  function nextId(collection) {
    var max = 0;
    collection.forEach(function (item) {
      if (item.id > max) max = item.id;
    });
    return max + 1;
  }

  /* ===== Sesión ===== */
  function getSession() {
    var raw = sessionStorage.getItem(SESSION);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) {}
    }
    return null;
  }

  function setSession(userId, userRole) {
    sessionStorage.setItem(SESSION, JSON.stringify({ userId: userId, role: userRole }));
  }

  function clearSession() {
    sessionStorage.removeItem(SESSION);
  }

  /* ===== Usuarios ===== */
  function findUserByEmail(email) {
    var data = loadData();
    return data.users.find(function (u) { return u.email === email; }) || null;
  }

  function findUserById(id) {
    var data = loadData();
    return data.users.find(function (u) { return u.id === id; }) || null;
  }

  function createUser(name, email, phone, password) {
    var data = loadData();
    if (data.users.some(function (u) { return u.email === email; })) {
      return { error: 'El correo electrónico ya está registrado.' };
    }
    var user = {
      id: nextId(data.users),
      name: name,
      email: email,
      phone: phone,
      password: password,
      role: 'cliente',
      address: '',
      createdAt: Date.now()
    };
    data.users.push(user);
    saveData(data);
    return { user: user };
  }

  function updateUser(id, fields) {
    var data = loadData();
    var idx = data.users.findIndex(function (u) { return u.id === id; });
    if (idx === -1) return false;
    Object.keys(fields).forEach(function (k) {
      if (k !== 'id' && k !== 'email' && k !== 'role') {
        data.users[idx][k] = fields[k];
      }
    });
    saveData(data);
    return true;
  }

  function getUsersByRole(role) {
    var data = loadData();
    return data.users.filter(function (u) { return u.role === role; });
  }

  function getAllUsers() {
    return loadData().users;
  }

  /* ===== Mascotas ===== */
  function getPetsByOwner(ownerId) {
    return loadData().pets.filter(function (p) { return p.ownerId === ownerId; });
  }

  function getAllPets() {
    return loadData().pets;
  }

  function getPetById(id) {
    return loadData().pets.find(function (p) { return p.id === id; }) || null;
  }

  function createPet(ownerId, name, species, breed, birthDate, weight) {
    var data = loadData();
    var pet = {
      id: nextId(data.pets),
      ownerId: ownerId,
      name: name,
      species: species,
      breed: breed || '',
      birthDate: birthDate || '',
      weight: weight || null,
      createdAt: Date.now()
    };
    data.pets.push(pet);
    saveData(data);
    return pet;
  }

  function updatePet(id, fields) {
    var data = loadData();
    var idx = data.pets.findIndex(function (p) { return p.id === id; });
    if (idx === -1) return false;
    Object.keys(fields).forEach(function (k) {
      if (k !== 'id' && k !== 'ownerId') {
        data.pets[idx][k] = fields[k];
      }
    });
    saveData(data);
    return true;
  }

  function deletePet(id) {
    var data = loadData();
    var hasFutureAppointments = data.appointments.some(function (a) {
      return a.petId === id && a.date >= todayStr() && a.status !== 'cancelada' && a.status !== 'completada';
    });
    if (hasFutureAppointments) {
      return { error: 'La mascota tiene citas futuras. Confirma la eliminación.' };
    }
    data.pets = data.pets.filter(function (p) { return p.id !== id; });
    data.vaccines = data.vaccines.filter(function (v) { return v.petId !== id; });
    saveData(data);
    return { success: true };
  }

  function searchPets(query) {
    var q = query.toLowerCase();
    return loadData().pets.filter(function (p) {
      return p.name.toLowerCase().indexOf(q) !== -1 ||
             p.species.toLowerCase().indexOf(q) !== -1 ||
             (p.breed && p.breed.toLowerCase().indexOf(q) !== -1);
    });
  }

  /* ===== Citas ===== */
  function getAllAppointments() {
    return loadData().appointments;
  }

  function getAppointmentsByOwner(ownerId) {
    return loadData().appointments.filter(function (a) { return a.ownerId === ownerId; });
  }

  function getAppointmentsByVet(vetId) {
    return loadData().appointments.filter(function (a) { return a.vetId === vetId; });
  }

  function getAppointmentsByPet(petId) {
    return loadData().appointments.filter(function (a) { return a.petId === petId; });
  }

  function getAppointmentById(id) {
    return loadData().appointments.find(function (a) { return a.id === id; }) || null;
  }

  function createAppointment(ownerId, petId, vetId, serviceId, date, time) {
    var data = loadData();
    var conflict = data.appointments.some(function (a) {
      return a.vetId === vetId && a.date === date && a.time === time &&
             a.status !== 'cancelada' && a.status !== 'no_asistio';
    });
    if (conflict) {
      return { error: 'El horario seleccionado no está disponible.' };
    }
    var apt = {
      id: nextId(data.appointments),
      ownerId: ownerId,
      petId: petId,
      vetId: vetId,
      serviceId: serviceId,
      date: date,
      time: time,
      status: 'pendiente',
      notes: null,
      createdAt: Date.now()
    };
    data.appointments.push(apt);
    saveData(data);
    return { appointment: apt };
  }

  function updateAppointment(id, fields) {
    var data = loadData();
    var idx = data.appointments.findIndex(function (a) { return a.id === id; });
    if (idx === -1) return false;
    Object.keys(fields).forEach(function (k) {
      if (k !== 'id') {
        data.appointments[idx][k] = fields[k];
      }
    });
    saveData(data);
    return true;
  }

  function cancelAppointment(id) {
    return updateAppointment(id, { status: 'cancelada' });
  }

  function isTimeSlotAvailable(vetId, date, time, excludeId) {
    var data = loadData();
    return !data.appointments.some(function (a) {
      if (excludeId && a.id === excludeId) return false;
      return a.vetId === vetId && a.date === date && a.time === time &&
             a.status !== 'cancelada' && a.status !== 'no_asistio';
    });
  }

  function getAvailableTimeSlots(vetId, date) {
    var slots = [];
    for (var h = 8; h <= 18; h++) {
      for (var m = 0; m < 60; m += 30) {
        var time = (h < 10 ? '0' : '') + h + ':' + (m === 0 ? '00' : '30');
        if (isTimeSlotAvailable(vetId, date, time)) {
          slots.push(time);
        }
      }
    }
    return slots;
  }

  function searchAppointments(query, filter) {
    var data = loadData();
    var q = query.toLowerCase();
    return data.appointments.filter(function (a) {
      if (filter && filter !== 'all' && a.status !== filter) return false;
      if (!query) return true;
      var pet = getPetById(a.petId);
      var owner = findUserById(a.ownerId);
      var vet = findUserById(a.vetId);
      var matchPet = pet && pet.name.toLowerCase().indexOf(q) !== -1;
      var matchOwner = owner && owner.name.toLowerCase().indexOf(q) !== -1;
      var matchVet = vet && vet.name.toLowerCase().indexOf(q) !== -1;
      return matchPet || matchOwner || matchVet;
    });
  }

  /* ===== Vacunas ===== */
  function getVaccinesByPet(petId) {
    return loadData().vaccines.filter(function (v) { return v.petId === petId; });
  }

  function addVaccine(petId, name, date, nextDate) {
    var data = loadData();
    var vacc = {
      id: nextId(data.vaccines),
      petId: petId,
      name: name,
      date: date,
      nextDate: nextDate || '',
      createdAt: Date.now()
    };
    data.vaccines.push(vacc);
    saveData(data);
    return vacc;
  }

  /* ===== Lista de Espera ===== */
  function getWaitlist() {
    return loadData().waitlist;
  }

  function addToWaitlist(ownerId, vetId, date, time) {
    var data = loadData();
    var entry = {
      id: nextId(data.waitlist),
      ownerId: ownerId,
      vetId: vetId,
      date: date,
      time: time,
      createdAt: Date.now()
    };
    data.waitlist.push(entry);
    saveData(data);
    return entry;
  }

  function removeFromWaitlist(id) {
    var data = loadData();
    data.waitlist = data.waitlist.filter(function (w) { return w.id !== id; });
    saveData(data);
  }

  function checkWaitlistAvailability(vetId, date, time) {
    var data = loadData();
    if (!isTimeSlotAvailable(vetId, date, time)) return false;
    var waitlist = data.waitlist.filter(function (w) {
      return w.vetId === vetId && w.date === date && w.time === time;
    });
    if (waitlist.length === 0) return false;
    removeFromWaitlist(waitlist[0].id);
    return waitlist[0];
  }

  /* ===== Servicios ===== */
  function getServices() {
    return loadData().services;
  }

  function getServiceById(id) {
    return loadData().services.find(function (s) { return s.id === id; }) || null;
  }

  function createService(name, duration, price, description) {
    var data = loadData();
    var svc = {
      id: nextId(data.services),
      name: name,
      duration: parseInt(duration, 10),
      price: parseInt(price, 10),
      description: description || ''
    };
    data.services.push(svc);
    saveData(data);
    return svc;
  }

  function updateService(id, fields) {
    var data = loadData();
    var idx = data.services.findIndex(function (s) { return s.id === id; });
    if (idx === -1) return false;
    Object.keys(fields).forEach(function (k) {
      if (k !== 'id') data.services[idx][k] = fields[k];
    });
    saveData(data);
    return true;
  }

  function deleteService(id) {
    var data = loadData();
    data.services = data.services.filter(function (s) { return s.id !== id; });
    saveData(data);
  }

  /* ===== Utilerías ===== */
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' +
      ((d.getMonth() + 1) < 10 ? '0' : '') + (d.getMonth() + 1) + '-' +
      (d.getDate() < 10 ? '0' : '') + d.getDate();
  }

  function formatDate(dateStr) {
    var parts = dateStr.split('-');
    return parts[2] + '/' + parts[1] + '/' + parts[0];
  }

  function formatCurrency(amount) {
    return '$' + amount.toLocaleString('es-MX');
  }

  function getRoleLabel(role) {
    var labels = { admin: 'Administrador', veterinario: 'Veterinario', cliente: 'Cliente' };
    return labels[role] || role;
  }

  function getStatusLabel(status) {
    var labels = {
      pendiente: 'Pendiente',
      confirmada: 'Confirmada',
      en_curso: 'En curso',
      completada: 'Completada',
      cancelada: 'Cancelada',
      no_asistio: 'No asistió'
    };
    return labels[status] || status;
  }

  function getAppointmentsForDate(date) {
    return loadData().appointments.filter(function (a) {
      return a.date === date && a.status !== 'cancelada';
    });
  }

  function getAppointmentsForMonth(year, month) {
    var prefix = year + '-' + (month < 10 ? '0' : '') + month;
    return loadData().appointments.filter(function (a) {
      return a.date.indexOf(prefix) === 0 && a.status !== 'cancelada';
    });
  }

  /* ===== Dashboard stats ===== */
  function getDashboardStats() {
    var data = loadData();
    var today = todayStr();
    var todayApts = data.appointments.filter(function (a) { return a.date === today; });
    var activeVets = data.users.filter(function (u) { return u.role === 'veterinario'; });
    var totalApts = data.appointments.length;
    var canceled = data.appointments.filter(function (a) { return a.status === 'cancelada'; }).length;
    var cancelRate = totalApts > 0 ? ((canceled / totalApts) * 100).toFixed(1) : '0';
    var nextApts = data.appointments.filter(function (a) {
      return a.date > today || (a.date === today && a.status === 'pendiente');
    }).slice(0, 5);

    return {
      todayApts: todayApts.length,
      activeVets: activeVets.length,
      cancelRate: cancelRate,
      totalApts: totalApts,
      nextApts: nextApts
    };
  }

  /* ===== Reportes ===== */
  function getReportData(dateFrom, dateTo, vetId, species) {
    var data = loadData();
    return data.appointments.filter(function (a) {
      if (dateFrom && a.date < dateFrom) return false;
      if (dateTo && a.date > dateTo) return false;
      if (vetId && a.vetId !== parseInt(vetId, 10)) return false;
      if (species) {
        var pet = getPetById(a.petId);
        if (!pet || pet.species !== species) return false;
      }
      return true;
    });
  }

  function exportToCsv(records) {
    var header = 'ID,Fecha,Hora,Mascota,Propietario,Veterinario,Servicio,Estado';
    var rows = records.map(function (a) {
      var pet = getPetById(a.petId);
      var owner = findUserById(a.ownerId);
      var vet = findUserById(a.vetId);
      var svc = getServiceById(a.serviceId);
      return [
        a.id,
        a.date,
        a.time,
        pet ? pet.name : '',
        owner ? owner.name : '',
        vet ? vet.name : '',
        svc ? svc.name : '',
        getStatusLabel(a.status)
      ].join(',');
    });
    return header + '\n' + rows.join('\n');
  }

  /* ===== Inicialización ===== */
  loadData();

  return {
    loadData: loadData,
    saveData: saveData,
    getSession: getSession,
    setSession: setSession,
    clearSession: clearSession,
    findUserByEmail: findUserByEmail,
    findUserById: findUserById,
    createUser: createUser,
    updateUser: updateUser,
    getUsersByRole: getUsersByRole,
    getAllUsers: getAllUsers,
    getPetsByOwner: getPetsByOwner,
    getAllPets: getAllPets,
    getPetById: getPetById,
    createPet: createPet,
    updatePet: updatePet,
    deletePet: deletePet,
    searchPets: searchPets,
    getAllAppointments: getAllAppointments,
    getAppointmentsByOwner: getAppointmentsByOwner,
    getAppointmentsByVet: getAppointmentsByVet,
    getAppointmentsByPet: getAppointmentsByPet,
    getAppointmentById: getAppointmentById,
    createAppointment: createAppointment,
    updateAppointment: updateAppointment,
    cancelAppointment: cancelAppointment,
    isTimeSlotAvailable: isTimeSlotAvailable,
    getAvailableTimeSlots: getAvailableTimeSlots,
    searchAppointments: searchAppointments,
    getVaccinesByPet: getVaccinesByPet,
    addVaccine: addVaccine,
    getWaitlist: getWaitlist,
    addToWaitlist: addToWaitlist,
    removeFromWaitlist: removeFromWaitlist,
    checkWaitlistAvailability: checkWaitlistAvailability,
    getServices: getServices,
    getServiceById: getServiceById,
    createService: createService,
    updateService: updateService,
    deleteService: deleteService,
    todayStr: todayStr,
    formatDate: formatDate,
    formatCurrency: formatCurrency,
    getRoleLabel: getRoleLabel,
    getStatusLabel: getStatusLabel,
    getAppointmentsForDate: getAppointmentsForDate,
    getAppointmentsForMonth: getAppointmentsForMonth,
    getDashboardStats: getDashboardStats,
    getReportData: getReportData,
    exportToCsv: exportToCsv
  };
})();
