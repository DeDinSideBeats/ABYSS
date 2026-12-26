import { firebaseConfig } from './firebase-config.js';

const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';
const page = document.querySelector('[data-page]').dataset.page;
const msg = document.getElementById('msg');
const form = document.getElementById('form');
const say = (text) => { msg.textContent = text; };
const lock = (on) => document.querySelectorAll('.auth button').forEach((b) => { b.disabled = on; });
const errors = {
  'auth/invalid-credential': 'Неправильний email або пароль.',
  'auth/email-already-in-use': 'Акаунт із таким email уже існує.',
  'auth/weak-password': 'Пароль занадто слабкий.',
  'auth/password-does-not-meet-requirements': 'Пароль не відповідає вимогам.',
  'auth/invalid-email': 'Перевірте email.',
  'auth/too-many-requests': 'Забагато спроб. Спробуйте пізніше.',
};
const run = async (task) => {
  lock(true);
  say('');
  try { await task(); }
  catch (e) { console.error(e); say(errors[e.code] || 'Не вдалося виконати дію. Спробуйте ще раз.'); }
  finally { lock(false); }
};

async function start() {
  const [app, auth, db] = await Promise.all(
    ['app', 'auth', 'firestore'].map((m) => import(`${SDK}firebase-${m}.js`)));
  const fire = app.initializeApp(firebaseConfig);
  const session = auth.getAuth(fire);
  session.languageCode = 'uk';
  const store = db.getFirestore(fire);
  const profile = (user) => db.doc(store, 'users', user.uid);
  const save = (user, data) => db.setDoc(profile(user),
    { name: data.get('name').trim(), newsletter: data.has('newsletter') });

  const submit = {
    login: async (d) => {
      await auth.signInWithEmailAndPassword(session, d.get('email'), d.get('password'));
      location.href = 'account.html';
    },
    register: async (d) => {
      const { user } = await auth.createUserWithEmailAndPassword(session, d.get('email'), d.get('password'));
      // Акаунт уже створено: збій листа чи профілю не має виглядати як невдала реєстрація.
      await Promise.allSettled([save(user, d), auth.sendEmailVerification(user)]);
      location.href = 'account.html';
    },
    reset: async (d) => {
      await auth.sendPasswordResetEmail(session, d.get('email'));
      say('Якщо такий акаунт є, лист для відновлення вже надіслано.');
    },
    account: async (d) => {
      await save(session.currentUser, d);
      say('Збережено.');
    },
  }[page];
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    run(() => submit(data));
  });

  if (page !== 'account') return lock(false);

  document.getElementById('logout').onclick = () => run(() => auth.signOut(session));
  document.getElementById('resend').onclick = () => run(async () => {
    await auth.sendEmailVerification(session.currentUser);
    say('Лист надіслано. Перевірте також папку «Спам».');
  });
  document.getElementById('remove').addEventListener('submit', (e) => {
    e.preventDefault();
    const password = new FormData(e.target).get('password');
    run(async () => {
      const user = session.currentUser;
      await auth.reauthenticateWithCredential(user, auth.EmailAuthProvider.credential(user.email, password));
      await db.deleteDoc(profile(user));
      await auth.deleteUser(user);
    });
  });
  auth.onAuthStateChanged(session, (user) => {
    if (!user) { location.replace('login.html'); return; }
    document.getElementById('panel').hidden = false;
    document.getElementById('who').textContent = user.email;
    document.getElementById('verify').hidden = user.emailVerified;
    run(async () => {
      const data = (await db.getDoc(profile(user))).data() || {};
      form.elements.name.value = data.name || '';
      form.elements.newsletter.checked = !!data.newsletter;
    });
  });
}

lock(true);
if (!firebaseConfig) say('Реєстрація ще не підключена. Плагіни можна завантажувати без акаунта.');
else start().catch((e) => { console.error(e); say('Не вдалося підключитися. Оновіть сторінку.'); });
