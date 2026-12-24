// Account page: a demo profile that is stored only in this browser.
// There is no password and no real sign-in until the site has a backend.

(function () {
  'use strict';

  const PROFILES_KEY = 'users';
  const CURRENT_KEY = 'currentUser';

  const byId = (id) => document.getElementById(id);

  function read(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch (error) {
      return null;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getProfiles() {
    const profiles = read(PROFILES_KEY);
    return Array.isArray(profiles) ? profiles.filter((profile) => profile && profile.email) : [];
  }

  function getCurrentProfile() {
    const profile = read(CURRENT_KEY);
    return profile && profile.email ? profile : null;
  }

  // Earlier versions of this page stored passwords as plain text
  function removeStoredPasswords() {
    const withoutPassword = (profile) => {
      const { password, ...rest } = profile;
      return rest;
    };

    const hasPassword = (profile) => Boolean(profile) && profile.password !== undefined;

    const profiles = read(PROFILES_KEY);
    if (Array.isArray(profiles) && profiles.some(hasPassword)) {
      write(PROFILES_KEY, profiles.filter(Boolean).map(withoutPassword));
    }

    const current = read(CURRENT_KEY);
    if (hasPassword(current)) {
      write(CURRENT_KEY, withoutPassword(current));
    }
  }

  function setStatus(message) {
    byId('accountStatus').textContent = message;
  }

  function showSavedProfiles() {
    const profiles = getProfiles();
    const buttons = profiles.map((profile) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'dashboard-link';
      button.textContent = `Continue as ${profile.name} (${profile.email})`;
      button.addEventListener('click', () => openProfile(profile, 'Profile opened.'));
      return button;
    });

    byId('savedProfileList').replaceChildren(...buttons);
    byId('savedProfiles').hidden = profiles.length === 0;
  }

  function render() {
    const profile = getCurrentProfile();

    byId('profileView').hidden = !profile;
    byId('profileFormView').hidden = Boolean(profile);

    if (profile) {
      byId('userName').textContent = profile.name;
      byId('userEmail').textContent = profile.email;
      byId('userPhone').textContent = profile.phone;
    } else {
      showSavedProfiles();
    }
  }

  function openProfile(profile, message) {
    try {
      write(CURRENT_KEY, profile);
    } catch (error) {
      setStatus('The profile could not be saved, because this browser does not allow storage.');
      return;
    }
    render();
    setStatus(message);
    byId('profileView').querySelector('h2').focus();
  }

  function handleSave(event) {
    event.preventDefault();

    const details = {
      name: byId('profileName').value.trim(),
      email: byId('profileEmail').value.trim(),
      phone: byId('profilePhone').value.trim()
    };

    // The email identifies a profile: a known one is updated, not added twice
    const profiles = getProfiles();
    const isSame = (profile) => profile.email.toLowerCase() === details.email.toLowerCase();
    const existing = profiles.find(isSame);
    const profile = existing
      ? { ...existing, ...details }
      : { id: Date.now(), ...details, createdAt: new Date().toISOString() };

    try {
      write(PROFILES_KEY, [...profiles.filter((item) => !isSame(item)), profile]);
    } catch (error) {
      setStatus('The profile could not be saved, because this browser does not allow storage.');
      return;
    }

    byId('profileForm').reset();
    openProfile(profile, existing ? 'Profile updated in this browser.' : 'Profile saved in this browser.');
  }

  function handleLogout() {
    localStorage.removeItem(CURRENT_KEY);
    render();
    setStatus('You are logged out. The profile is still saved in this browser.');
    byId('profileFormView').querySelector('h2').focus();
  }

  removeStoredPasswords();
  byId('profileForm').addEventListener('submit', handleSave);
  byId('logoutButton').addEventListener('click', handleLogout);
  render();
})();
